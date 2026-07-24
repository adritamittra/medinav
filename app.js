/* =====================================================================
   MEDINAV CA-16 — prototype logic
   Translation, provider matching, dictionary, and the chatbot are all
   real, working code — but where a genuine backend/AI service would be
   needed for a live version (translation API, LLM chatbot, push
   notifications), this uses honest, clearly-labeled substitutes so the
   demo works with zero setup. Search "TODO" for exactly what to swap
   in for a production version.
   ===================================================================== */

// Get a real key at https://console.cloud.google.com/ → create a project →
// enable "Places API" and "Maps JavaScript API" → Credentials → Create API
// key → restrict it to your domain/localhost. Google gives a free monthly
// credit that comfortably covers a demo's worth of searches. Until a real
// key is set, the live search button explains what's missing instead of
// silently failing.
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';

const state = {
  lang: 'es',        // 'en' | 'es' | 'zh' | 'vi'
  location: 'Mountain View, CA',
  plan: 'SCFHP',      // 'SCFHP' | 'VHP' | 'KAISER' | 'UNSURE'
  view: 'home',
};

/* ---------------- UI strings (bilingual chrome) ---------------- */
const STRINGS = {
  nav_home: { en: 'Home', es: 'Inicio', zh: '首页', vi: 'Trang chủ' },
  nav_find_care: { en: 'Find Care', es: 'Buscar Ayuda', zh: '寻找服务', vi: 'Tìm Trợ Giúp' },
  nav_renewal: { en: 'Renewal Tracker', es: 'Seguimiento de Renovación', zh: '续保追踪', vi: 'Theo Dõi Gia Hạn' },
  nav_dictionary: { en: 'Dictionary', es: 'Diccionario', zh: '术语词典', vi: 'Từ Điển' },
  nav_help_now: { en: 'Help Now', es: 'Ayuda Ahora', zh: '立即求助', vi: 'Cần Giúp Ngay' },
  ob_location_label: { en: 'Your city (CA-16)', es: 'Su ciudad (CA-16)', zh: '您所在的城市（CA-16选区）', vi: 'Thành phố của bạn (CA-16)' },
  ob_plan_label: { en: 'Your Medi-Cal plan', es: 'Su plan de Medi-Cal', zh: '您的 Medi-Cal 计划', vi: 'Chương trình Medi-Cal của bạn' },
  ob_submit_btn: { en: 'Get started', es: 'Comenzar', zh: '开始使用', vi: 'Bắt đầu' },
  qc_find_title: { en: 'Find Care', es: 'Buscar Ayuda', zh: '寻找服务', vi: 'Tìm Trợ Giúp' },
  qc_find_desc: { en: 'Match with a clinic near you', es: 'Encuentre una clínica cerca de usted', zh: '匹配您附近的诊所', vi: 'Kết nối với phòng khám gần bạn' },
  qc_renewal_title: { en: 'Renewal Tracker', es: 'Seguimiento de Renovación', zh: '续保追踪', vi: 'Theo Dõi Gia Hạn' },
  qc_renewal_desc: { en: 'Keep your Medi-Cal active', es: 'Mantenga su Medi-Cal activo', zh: '保持您的 Medi-Cal 有效', vi: 'Giữ Medi-Cal của bạn luôn hoạt động' },
  qc_dict_title: { en: 'Jargon-Buster', es: 'Diccionario Fácil', zh: '术语解读', vi: 'Giải Thích Thuật Ngữ' },
  qc_dict_desc: { en: 'Confusing terms, explained', es: 'Términos confusos, explicados', zh: '解释令人困惑的术语', vi: 'Các thuật ngữ khó hiểu, được giải thích' },
  qc_help_title: { en: 'Help Now', es: 'Ayuda Ahora', zh: '立即求助', vi: 'Cần Giúp Ngay' },
  qc_help_desc: { en: 'Hotline & chat support', es: 'Línea de ayuda y chat', zh: '热线与聊天支持', vi: 'Đường dây nóng & trò chuyện hỗ trợ' },
  fc_title: { en: 'Find Care', es: 'Buscar Ayuda', zh: '寻找服务', vi: 'Tìm Trợ Giúp' },
  fc_sub: { en: "Tap how you'd rather get support — we'll match you with real options nearby.", es: 'Toque cómo prefiere recibir apoyo — le mostraremos opciones reales cerca de usted.', zh: '点选您希望获得支持的方式——我们将为您匹配附近的真实选项。', vi: 'Chọn cách bạn muốn nhận hỗ trợ — chúng tôi sẽ giới thiệu các lựa chọn thực tế gần bạn.' },
  filter_all: { en: 'All', es: 'Todos', zh: '全部', vi: 'Tất cả' },
  filter_school: { en: '🏫 At school', es: '🏫 En la escuela', zh: '🏫 在学校', vi: '🏫 Tại trường học' },
  filter_youth_space: { en: '🎨 Youth-only space', es: '🎨 Espacio solo para jóvenes', zh: '🎨 青少年专属空间', vi: '🎨 Không gian dành riêng cho thanh thiếu niên' },
  filter_telehealth: { en: '🏠 Telehealth', es: '🏠 Telesalud', zh: '🏠 远程医疗', vi: '🏠 Khám từ xa' },
  call_btn: { en: 'Call', es: 'Llamar', zh: '致电', vi: 'Gọi' },
  email_btn: { en: 'Email', es: 'Correo', zh: '发邮件', vi: 'Email' },
  transit_btn: { en: 'Transit directions', es: 'Ruta en transporte público', zh: '公共交通路线', vi: 'Chỉ đường bằng xe buýt/tàu' },
  driving_btn: { en: 'Driving', es: 'En auto', zh: '驾车路线', vi: 'Lái xe' },
  plan_match_badge: { en: '✓ Matches your plan', es: '✓ Coincide con su plan', zh: '✓ 符合您的计划', vi: '✓ Phù hợp với chương trình của bạn' },
  no_insurance_badge: { en: 'No insurance needed', es: 'No necesita seguro', zh: '无需保险', vi: 'Không cần bảo hiểm' },
  rt_title: { en: 'Renewal Tracker', es: 'Seguimiento de Renovación', zh: '续保追踪', vi: 'Theo Dõi Gia Hạn' },
  rt_sub: { en: "Follow these steps so your Medi-Cal coverage doesn't lapse.", es: 'Siga estos pasos para que su cobertura de Medi-Cal no se interrumpa.', zh: '按照以下步骤操作，确保您的 Medi-Cal 保险不会中断。', vi: 'Làm theo các bước này để bảo hiểm Medi-Cal của bạn không bị gián đoạn.' },
  rt_test_alert_btn: { en: '🔔 Test a reminder notification', es: '🔔 Probar una notificación de recordatorio', zh: '🔔 测试提醒通知', vi: '🔔 Thử thông báo nhắc nhở' },
  alert_demo_text: { en: 'This shows what a real reminder would look like. A live version would need a backend to send these automatically — this button just previews one.', es: 'Esto muestra cómo se vería un recordatorio real. Una versión en vivo necesitaría un servidor para enviarlos automáticamente — este botón solo muestra una vista previa.', zh: '这展示了真实提醒的样子。实际版本需要服务器才能自动发送——此按钮仅用于预览。', vi: 'Đây là ví dụ về một thông báo nhắc nhở thật. Phiên bản chính thức sẽ cần một máy chủ để gửi tự động — nút này chỉ để xem trước.' },
  alert_notif_title: { en: 'MediNav Alert', es: 'Alerta de MediNav', zh: 'MediNav 提醒', vi: 'Thông Báo MediNav' },
  alert_notif_body: { en: 'Your Medi-Cal renewal packet is due soon. Tap to see what documents you need.', es: 'Su paquete de renovación de Medi-Cal vence pronto. Toque para ver qué documentos necesita.', zh: '您的 Medi-Cal 续保材料即将到期。点击查看您需要哪些文件。', vi: 'Hồ sơ gia hạn Medi-Cal của bạn sắp đến hạn. Nhấn để xem bạn cần giấy tờ gì.' },
  dict_title: { en: 'Jargon-Buster Dictionary', es: 'Diccionario Fácil', zh: '术语解读词典', vi: 'Từ Điển Giải Thích Thuật Ngữ' },
  dict_sub: { en: 'Confusing healthcare terms, translated into plain language.', es: 'Términos de salud confusos, traducidos a lenguaje sencillo.', zh: '将令人困惑的医疗术语翻译成通俗易懂的语言。', vi: 'Các thuật ngữ y tế khó hiểu, được dịch sang ngôn ngữ đơn giản.' },
  dict_search_ph: { en: 'Search a term...', es: 'Buscar un término...', zh: '搜索术语…', vi: 'Tìm một thuật ngữ...' },
  help_title: { en: 'Help Now', es: 'Ayuda Ahora', zh: '立即求助', vi: 'Cần Giúp Ngay' },
  help_sub: { en: "If you're struggling, you don't have to figure it out alone.", es: 'Si está pasando por un momento difícil, no tiene que resolverlo solo/a.', zh: '如果您正在经历困难，您不必独自面对。', vi: 'Nếu bạn đang gặp khó khăn, bạn không cần phải tự mình giải quyết.' },
  crisis_banner_title: { en: 'Talk to someone right now — free, confidential, 24/7', es: 'Hable con alguien ahora mismo — gratis, confidencial, las 24 horas', zh: '立即与人交谈——免费、保密、全天候', vi: 'Nói chuyện với ai đó ngay bây giờ — miễn phí, bảo mật, 24/7' },
  crisis_banner_sub: { en: "These are real people, not bots. Calling or texting doesn't cost anything.", es: 'Son personas reales, no robots. Llamar o enviar un mensaje de texto no cuesta nada.', zh: '这些是真人，不是机器人。拨打电话或发短信都不需要付费。', vi: 'Đây là những người thật, không phải rô-bốt. Gọi điện hoặc nhắn tin đều không tốn phí.' },
  crisis_988_btn: { en: 'Call 988', es: 'Llamar al 988', zh: '拨打 988', vi: 'Gọi 988' },
  crisis_988_text_btn: { en: 'Text 988', es: 'Enviar texto al 988', zh: '发短信至 988', vi: 'Nhắn tin 988' },
  crisis_cycl_btn: { en: 'CA Youth Crisis Line', es: 'Línea de Crisis Juvenil de CA', zh: '加州青少年危机热线', vi: 'Đường Dây Khủng Hoảng Thanh Thiếu Niên CA' },
  chatbot_heading: { en: 'Or chat here first', es: 'O chatee aquí primero', zh: '或先在此聊天', vi: 'Hoặc trò chuyện ở đây trước' },
  chat_input_ph: { en: 'Type a message...', es: 'Escriba un mensaje...', zh: '输入消息…', vi: 'Nhập tin nhắn...' },
  send_btn: { en: 'Send', es: 'Enviar', zh: '发送', vi: 'Gửi' },
  bot_disclaimer: { en: 'This chat uses simple keyword matching, not a real AI — for anything serious, please use the hotlines above.', es: 'Este chat usa coincidencia de palabras clave simple, no una IA real — para algo serio, use las líneas de ayuda de arriba.', zh: '此聊天使用简单的关键词匹配，并非真正的人工智能——如遇严重情况，请使用上方的求助热线。', vi: 'Cuộc trò chuyện này dùng cách so khớp từ khóa đơn giản, không phải AI thật — nếu có việc nghiêm trọng, vui lòng dùng đường dây nóng ở trên.' },
  chat_greeting: { en: "Hi, I'm the MediNav helper. Ask me about renewing Medi-Cal, finding a clinic, or what a confusing term means.", es: 'Hola, soy el asistente de MediNav. Pregúnteme sobre cómo renovar Medi-Cal, encontrar una clínica, o qué significa un término confuso.', zh: '您好，我是 MediNav 助手。您可以问我关于续保 Medi-Cal、寻找诊所，或某个术语的含义。', vi: 'Xin chào, tôi là trợ lý MediNav. Hãy hỏi tôi về việc gia hạn Medi-Cal, tìm phòng khám, hoặc ý nghĩa của một thuật ngữ khó hiểu.' },
  mic_unsupported: { en: 'Voice input is not supported in this browser.', es: 'La entrada de voz no es compatible con este navegador.', zh: '此浏览器不支持语音输入。', vi: 'Trình duyệt này không hỗ trợ nhập bằng giọng nói.' },
  search_more_btn: { en: 'Search more providers near you', es: 'Buscar más proveedores cerca de usted', zh: '搜索您附近的更多服务机构', vi: 'Tìm thêm dịch vụ gần bạn' },
  coverage_note: { en: "We've hand-verified the clinics above. Coverage is strongest in Mountain View, Palo Alto, and San Jose — for other CA-16 cities, use the search link below too.", es: 'Hemos verificado personalmente las clínicas de arriba. La cobertura es más completa en Mountain View, Palo Alto y San Jose — para otras ciudades de CA-16, use también el enlace de búsqueda abajo.', zh: '我们已对上述诊所逐一核实。Mountain View、Palo Alto 和 San Jose 的覆盖最全——如果您在 CA-16 选区的其他城市，也请使用下方的搜索链接。', vi: 'Chúng tôi đã tự xác minh các phòng khám ở trên. Phạm vi bao phủ tốt nhất là ở Mountain View, Palo Alto và San Jose — với các thành phố khác trong CA-16, hãy dùng thêm liên kết tìm kiếm bên dưới.' },
  impact_eyebrow: { en: 'Real impact, not vaporware', es: 'Impacto real, no promesas vacías', zh: '真实影响，并非空谈', vi: 'Tác động thực sự, không phải lời hứa suông' },
  impact_stat1_label: { en: 'Verified clinics across CA-16', es: 'Clínicas verificadas en todo CA-16', zh: '遍布 CA-16 选区的已核实诊所', vi: 'Phòng khám đã xác minh trên khắp CA-16' },
  impact_stat2_label: { en: 'Languages spoken', es: 'Idiomas disponibles', zh: '支持的语言', vi: 'Ngôn ngữ hỗ trợ' },
  impact_stat3_label: { en: 'Real crisis lines, one tap away', es: 'Líneas de crisis reales, a un toque', zh: '真实危机热线，一键可达', vi: 'Đường dây khủng hoảng thật, chỉ một chạm' },
  impact_stat4_label: { en: 'Cost for most Medi-Cal youth mental health care', es: 'Costo para la mayoría de la atención de salud mental de Medi-Cal para jóvenes', zh: '大多数 Medi-Cal 青少年心理健康服务的费用', vi: 'Chi phí cho hầu hết dịch vụ sức khỏe tâm thần Medi-Cal dành cho thanh thiếu niên' },
  preview_go_find_care: { en: 'Go to Find Care →', es: 'Ir a Buscar Ayuda →', zh: '前往寻找服务 →', vi: 'Đến Tìm Trợ Giúp →' },
  preview_go_renewal: { en: 'Go to Renewal Tracker →', es: 'Ir a Seguimiento de Renovación →', zh: '前往续保追踪 →', vi: 'Đến Theo Dõi Gia Hạn →' },
  preview_go_dictionary: { en: 'Go to Dictionary →', es: 'Ir al Diccionario →', zh: '前往词典 →', vi: 'Đến Từ Điển →' },
  preview_go_help: { en: 'Go to Help Now →', es: 'Ir a Ayuda Ahora →', zh: '前往立即求助 →', vi: 'Đến Cần Giúp Ngay →' },
  live_search_heading: { en: 'Search live, near your real location', es: 'Buscar en vivo, cerca de su ubicación real', zh: '实时搜索，基于您的真实位置', vi: 'Tìm kiếm trực tiếp, gần vị trí thực của bạn' },
  live_search_sub: { en: "Uses your device's location and real Google Maps data — not hand-verified for Medi-Cal, so call ahead to confirm.", es: 'Usa la ubicación de su dispositivo y datos reales de Google Maps — no verificados para Medi-Cal, así que llame antes para confirmar.', zh: '使用您设备的位置和真实的 Google 地图数据——未经人工核实是否接受 Medi-Cal，请提前致电确认。', vi: 'Sử dụng vị trí thiết bị của bạn và dữ liệu Google Maps thực — chưa được xác minh thủ công về việc chấp nhận Medi-Cal, hãy gọi trước để xác nhận.' },
  use_my_location_btn: { en: '📍 Use my location', es: '📍 Usar mi ubicación', zh: '📍 使用我的位置', vi: '📍 Dùng vị trí của tôi' },
  finding_location_msg: { en: 'Finding your location...', es: 'Buscando su ubicación...', zh: '正在定位…', vi: 'Đang xác định vị trí của bạn...' },
  searching_nearby_msg: { en: 'Searching nearby clinics...', es: 'Buscando clínicas cercanas...', zh: '正在搜索附近诊所…', vi: 'Đang tìm phòng khám gần đây...' },
  location_error_msg: { en: "Couldn't get your location — check your browser's location permission and try again.", es: 'No se pudo obtener su ubicación — revise el permiso de ubicación de su navegador e intente de nuevo.', zh: '无法获取您的位置——请检查浏览器的位置权限设置后重试。', vi: 'Không thể xác định vị trí của bạn — hãy kiểm tra quyền truy cập vị trí của trình duyệt và thử lại.' },
  maps_search_error_msg: { en: "The search didn't return results — try again in a moment.", es: 'La búsqueda no arrojó resultados — intente de nuevo en un momento.', zh: '搜索没有返回结果——请稍后再试。', vi: 'Tìm kiếm không có kết quả — hãy thử lại sau một chút.' },
  no_results_msg: { en: 'No nearby results found. Try the hand-verified list above instead.', es: 'No se encontraron resultados cercanos. Pruebe la lista verificada de arriba.', zh: '未找到附近的结果。请改用上方经过核实的列表。', vi: 'Không tìm thấy kết quả gần đây. Hãy thử danh sách đã được xác minh ở trên.' },
  maps_key_missing_title: { en: 'This feature needs a Google Maps API key', es: 'Esta función necesita una clave de API de Google Maps', zh: '此功能需要 Google 地图 API 密钥', vi: 'Tính năng này cần một khóa API Google Maps' },
  view_on_maps_btn: { en: 'View on Google Maps', es: 'Ver en Google Maps', zh: '在 Google 地图上查看', vi: 'Xem trên Google Maps' },
};

function bi(key) {
  const s = STRINGS[key];
  if (!s) return key;
  if (state.lang === 'en') return s.en;
  return `${s.en}<span class="bi-translated">${s[state.lang]}</span>`;
}
function biText(key) {
  const s = STRINGS[key];
  if (!s) return key;
  return state.lang === 'en' ? s.en : `${s.en} / ${s[state.lang]}`;
}
function applyStrings() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = bi(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = biText(el.dataset.i18nPh); });
}

/* ---------------- Verified real providers (same data used across this project) ---------------- */
const PROVIDERS = [
  {
    id: 'chac', name: 'CHAC — Community Health Awareness Council',
    address: null, phone: null, email: 'info@chacmv.org',
    tag: 'school', acceptsPlans: ['ANY'],
    en: "Delivers school-based counseling in partnership with Pacific Clinics — ask your school counselor to connect you, or email for general questions.",
    es: 'Ofrece asesoría en la escuela en asociación con Pacific Clinics — pida a su consejero escolar que la contacte, o envíe un correo para preguntas generales.',
    zh: '与 Pacific Clinics 合作在学校提供心理咨询——请让您的学校辅导员为您联系，或发邮件咨询一般问题。',
    vi: 'Cung cấp tư vấn tâm lý tại trường học, hợp tác với Pacific Clinics — hãy nhờ cố vấn trường học kết nối bạn, hoặc gửi email nếu có câu hỏi chung.',
  },
  {
    id: 'pacific', name: 'Pacific Clinics — Simple Steps Counseling',
    address: '590 W El Camino Real, Mountain View, CA 94040', phone: '408-379-3796',
    tag: 'telehealth', acceptsPlans: ['SCFHP', 'VHP'],
    en: 'Individual and family therapy, in person or by video call, built for Medi-Cal members.',
    es: 'Terapia individual y familiar, en persona o por videollamada, diseñada para miembros de Medi-Cal.',
    zh: '为 Medi-Cal 成员设计的个人及家庭治疗，可选面对面或视频通话。',
    vi: 'Trị liệu cá nhân và gia đình, trực tiếp hoặc qua video call, dành cho thành viên Medi-Cal.',
  },
  {
    id: 'allcove', name: 'allcove Youth Center',
    address: '2741 Middlefield Road, Suite 102, Palo Alto, CA 94306', phone: '650-798-6330',
    tag: 'youth_space', acceptsPlans: ['ANY'],
    en: 'Free drop-in support for ages 12–25 — no insurance or appointment required.',
    es: 'Apoyo gratuito sin cita previa para edades de 12 a 25 años — no se requiere seguro ni cita.',
    zh: '面向12至25岁青少年的免费随时到访支持——无需保险或预约。',
    vi: 'Hỗ trợ miễn phí, không cần hẹn trước, cho độ tuổi 12–25 — không cần bảo hiểm hay lịch hẹn.',
  },
  {
    id: 'kaiser', name: 'Kaiser Permanente Child Psychiatry',
    address: '565 Castro St, Mountain View, CA 94041', phone: '408-366-4450',
    tag: 'telehealth', acceptsPlans: ['KAISER'],
    en: 'Therapy and medication management for Medi-Cal-assigned Kaiser members, no referral needed.',
    es: 'Terapia y manejo de medicamentos para miembros de Kaiser asignados a Medi-Cal, sin necesidad de referencia.',
    zh: '为分配至凯撒的 Medi-Cal 成员提供治疗和药物管理，无需转诊。',
    vi: 'Trị liệu và quản lý thuốc cho thành viên Kaiser thuộc Medi-Cal, không cần giấy giới thiệu.',
  },
  {
    id: 'gardner', name: 'Gardner Health Services — Youth Programs',
    address: null, phone: '1-800-704-0900',
    tag: 'telehealth', acceptsPlans: ['SCFHP', 'VHP'],
    en: 'Community mental health counseling in San Jose for ages 6–18. Accepts Medi-Cal only — call the county line to get referred.',
    es: 'Asesoría de salud mental comunitaria en San Jose para edades de 6 a 18 años. Solo acepta Medi-Cal — llame a la línea del condado para obtener una referencia.',
    zh: '圣何塞社区心理健康咨询，服务对象为6至18岁青少年。仅接受 Medi-Cal——请致电县热线获取转诊。',
    vi: 'Tư vấn sức khỏe tâm thần cộng đồng tại San Jose cho độ tuổi 6–18. Chỉ chấp nhận Medi-Cal — gọi đường dây của quận để được giới thiệu.',
  },
  {
    id: 'billwilson', name: 'Bill Wilson Center — Youth & Family Mental Health',
    address: null, phone: '408-243-0222',
    tag: 'telehealth', acceptsPlans: ['SCFHP', 'VHP'],
    en: 'Individual and family therapy for youth up to 21 with full-scope Medi-Cal, based in San Jose. Call and ask for an Intake Counselor.',
    es: 'Terapia individual y familiar para jóvenes de hasta 21 años con Medi-Cal de alcance completo, con sede en San Jose. Llame y pida hablar con un Consejero de Admisión.',
    zh: '为持有全额 Medi-Cal 保险、21岁以下的青少年提供个人及家庭治疗，位于圣何塞。请致电并要求与接待顾问通话。',
    vi: 'Trị liệu cá nhân và gia đình cho thanh thiếu niên đến 21 tuổi có Medi-Cal toàn diện, có trụ sở tại San Jose. Gọi điện và yêu cầu nói chuyện với Cố Vấn Tiếp Nhận.',
  },
  {
    id: 'bhuc', name: 'Santa Clara County Behavioral Health Urgent Care',
    address: null, phone: '1-800-704-0900',
    tag: 'youth_space', acceptsPlans: ['ANY'],
    en: 'Walk-in urgent mental health care for county residents with no insurance or Medi-Cal — no appointment needed. Call to find your nearest location.',
    es: 'Atención urgente de salud mental sin cita previa para residentes del condado sin seguro o con Medi-Cal — no se necesita cita. Llame para encontrar la ubicación más cercana.',
    zh: '为无保险或使用 Medi-Cal 的县居民提供无需预约的紧急心理健康服务。请致电查找离您最近的地点。',
    vi: 'Chăm sóc sức khỏe tâm thần khẩn cấp không cần hẹn trước cho cư dân trong quận không có bảo hiểm hoặc dùng Medi-Cal — không cần lịch hẹn. Gọi điện để tìm địa điểm gần bạn nhất.',
  },
];

/* ---------------- Jargon-Buster dictionary ---------------- */
const DICTIONARY = [
  { term: 'EPSDT Services', icon: '🧸', en: 'Free checkups, vision, and dental exams if you are under 21.', es: 'Chequeos, exámenes de la vista y dentales gratis si tiene menos de 21 años.', zh: '21岁以下人士可享受免费体检、视力和牙科检查。', vi: 'Khám sức khỏe, mắt và răng miễn phí nếu bạn dưới 21 tuổi.' },
  { term: 'Managed Care Plan', icon: '📋', en: 'The company that organizes your network of doctors (like SCFHP or Kaiser).', es: 'La empresa que organiza su red de médicos (como SCFHP o Kaiser).', zh: '负责组织您医生网络的机构（如 SCFHP 或 Kaiser）。', vi: 'Công ty tổ chức mạng lưới bác sĩ của bạn (như SCFHP hoặc Kaiser).' },
  { term: 'Share of Cost', icon: '💵', en: 'An amount some people pay before Medi-Cal starts covering a service — most youth on Medi-Cal have $0.', es: 'Una cantidad que algunas personas pagan antes de que Medi-Cal comience a cubrir un servicio — la mayoría de los jóvenes en Medi-Cal pagan $0.', zh: '在 Medi-Cal 开始承保之前，部分人需支付的费用——大多数使用 Medi-Cal 的青少年为0美元。', vi: 'Số tiền một số người phải trả trước khi Medi-Cal bắt đầu chi trả — hầu hết thanh thiếu niên dùng Medi-Cal trả $0.' },
  { term: 'Redetermination', icon: '🔄', en: 'The yearly check where the state confirms you still qualify for Medi-Cal.', es: 'La revisión anual en la que el estado confirma que usted todavía califica para Medi-Cal.', zh: '州政府每年进行的核查，确认您是否仍符合 Medi-Cal 资格。', vi: 'Kiểm tra hàng năm để tiểu bang xác nhận bạn vẫn đủ điều kiện nhận Medi-Cal.' },
  { term: 'BenefitsCal', icon: '💻', en: "California's official website for managing your Medi-Cal and CalFresh benefits.", es: 'El sitio web oficial de California para administrar sus beneficios de Medi-Cal y CalFresh.', zh: '加州官方网站，用于管理您的 Medi-Cal 和 CalFresh 福利。', vi: 'Trang web chính thức của California để quản lý quyền lợi Medi-Cal và CalFresh của bạn.' },
  { term: 'Telehealth', icon: '📱', en: 'Getting care through a video or phone call instead of an in-person visit.', es: 'Recibir atención por videollamada o llamada telefónica en lugar de una visita en persona.', zh: '通过视频或电话获得医疗服务，而不是亲自到诊所就诊。', vi: 'Nhận chăm sóc y tế qua video hoặc điện thoại thay vì đến khám trực tiếp.' },
  { term: 'Primary Care Provider (PCP)', icon: '🩺', en: 'The main doctor you see first for most health needs.', es: 'El médico principal al que acude primero para la mayoría de sus necesidades de salud.', zh: '您大多数健康需求首先要看的主治医生。', vi: 'Bác sĩ chính bạn gặp đầu tiên cho hầu hết các nhu cầu sức khỏe.' },
  { term: 'Prior Authorization', icon: '✅', en: 'Extra approval your plan needs before it will cover certain care.', es: 'Aprobación adicional que su plan necesita antes de cubrir ciertos tipos de atención.', zh: '您的计划在承保某些医疗服务前所需的额外批准。', vi: 'Sự chấp thuận bổ sung mà chương trình của bạn cần trước khi chi trả cho một số dịch vụ.' },
  { term: 'Sliding Scale', icon: '📉', en: 'A cost that changes based on how much money your family makes.', es: 'Un costo que cambia según cuánto dinero gana su familia.', zh: '根据您家庭收入而调整的费用。', vi: 'Chi phí thay đổi tùy theo thu nhập của gia đình bạn.' },
  { term: 'Behavioral Health', icon: '🧠', en: 'Mental health and emotional wellbeing care.', es: 'Atención de salud mental y bienestar emocional.', zh: '心理健康与情绪福祉护理。', vi: 'Chăm sóc sức khỏe tâm thần và tinh thần.' },
];

/* ---------------- Renewal checklist ---------------- */
const CHECKLIST = [
  { id: 'watch', en: { t: 'Watch for your renewal packet', d: 'It arrives by mail or in your BenefitsCal inbox a few weeks before your deadline.' }, es: { t: 'Esté atento a su paquete de renovación', d: 'Llega por correo o a su bandeja de BenefitsCal unas semanas antes de su fecha límite.' }, zh: { t: '留意您的续保材料', d: '会在截止日期前几周通过邮寄或 BenefitsCal 收件箱送达。' }, vi: { t: 'Chú ý hồ sơ gia hạn của bạn', d: 'Hồ sơ sẽ đến qua thư hoặc hộp thư BenefitsCal vài tuần trước hạn chót.' } },
  { id: 'login', en: { t: 'Log in to BenefitsCal.com', d: 'Check that your household and income info is correct.' }, es: { t: 'Inicie sesión en BenefitsCal.com', d: 'Verifique que la información de su hogar e ingresos sea correcta.' }, zh: { t: '登录 BenefitsCal.com', d: '检查您的家庭和收入信息是否正确。' }, vi: { t: 'Đăng nhập vào BenefitsCal.com', d: 'Kiểm tra thông tin hộ gia đình và thu nhập của bạn có chính xác không.' } },
  { id: 'upload', en: { t: 'Upload requested documents', d: 'Usually proof of income, like a pay stub.' }, es: { t: 'Suba los documentos solicitados', d: 'Generalmente comprobante de ingresos, como un recibo de pago.' }, zh: { t: '上传所需文件', d: '通常是收入证明，如工资单。' }, vi: { t: 'Tải lên các giấy tờ được yêu cầu', d: 'Thường là bằng chứng thu nhập, như phiếu lương.' } },
  { id: 'submit', en: { t: 'Submit before your deadline', d: 'Missing it can mean a gap in coverage.' }, es: { t: 'Envíe antes de su fecha límite', d: 'No hacerlo puede causar una interrupción en su cobertura.' }, zh: { t: '在截止日期前提交', d: '逾期可能导致保险中断。' }, vi: { t: 'Nộp trước hạn chót', d: 'Bỏ lỡ có thể khiến bảo hiểm của bạn bị gián đoạn.' } },
  { id: 'confirm', en: { t: 'Watch for your confirmation notice', d: "That's how you know you're all set for another year." }, es: { t: 'Esté atento a su aviso de confirmación', d: 'Así sabrá que todo está listo para otro año.' }, zh: { t: '留意您的确认通知', d: '这表示您已顺利完成下一年度的续保。' }, vi: { t: 'Chú ý thông báo xác nhận', d: 'Đó là cách bạn biết mọi thứ đã sẵn sàng cho năm tiếp theo.' } },
];
let checklistState = {};

/* ---------------- Chatbot: keyword-based, NOT a real AI ----------------
   TODO(before going live): replace detectChatIntent()'s logic with a real
   call to an LLM API. Keep renderBotReply() and the crisis-first ordering
   the same — safety-critical messages should always be checked before
   any general-purpose model call, real or fake. */
const CRISIS_WORDS = ['kill myself', 'suicide', 'want to die', 'wish i was dead', 'wish i were dead', 'end my life', 'end it all', 'hurt myself', 'harm myself', 'self harm', 'self-harm', 'cutting myself', 'no reason to live', 'not worth living', "don't want to live", 'do not want to live', 'want to disappear', 'better off without me', 'want to be here anymore', "can't go on", 'cannot go on', 'giving up on life', 'give up on life'];
const FAQ_TRIGGERS = [
  { intent: 'renew', words: ['renew', 'renewal', 'redetermination', 'benefitscal', 'expire', 'expiring', 'lose coverage', 'lose my medi-cal'] },
  { intent: 'find_clinic', words: ['therapist', 'counselor', 'counseling', 'clinic', 'doctor', 'appointment', 'psychiatrist', 'someone to talk to'] },
  { intent: 'jargon', words: ['epsdt', 'managed care', 'share of cost', 'what does', 'what is', 'mean'] },
  { intent: 'insurance', words: ['kaiser', 'free', 'cost', 'insurance', 'pay', 'covered'] },
];

function detectChatIntent(text) {
  const lower = text.toLowerCase();
  if (CRISIS_WORDS.some(w => lower.includes(w))) return 'crisis';
  for (const trigger of FAQ_TRIGGERS) {
    if (trigger.words.some(w => lower.includes(w))) return trigger.intent;
  }
  return null;
}

const BOT_REPLIES = {
  renew: { en: 'Renewing (called "redetermination") just means confirming you still qualify for Medi-Cal every year. I can walk you through it step by step.', es: 'Renovar (llamado "redeterminación") solo significa confirmar que todavía califica para Medi-Cal cada año. Puedo guiarlo paso a paso.', zh: '续保（称为"资格重新核定"）只是每年确认您是否仍符合 Medi-Cal 资格。我可以一步步为您讲解。', vi: 'Gia hạn (gọi là "redetermination") chỉ có nghĩa là xác nhận bạn vẫn đủ điều kiện nhận Medi-Cal mỗi năm. Tôi có thể hướng dẫn bạn từng bước.' },
  find_clinic: { en: "I can help with that — tell me if you'd rather see someone at school, in a youth-only space, or by video call, and I'll point you to real options.", es: 'Puedo ayudar con eso — dígame si prefiere ver a alguien en la escuela, en un espacio solo para jóvenes, o por videollamada, y le mostraré opciones reales.', zh: '我可以帮您——请告诉我您希望在学校、青少年专属空间还是通过视频通话获得帮助，我会为您推荐真实的选项。', vi: 'Tôi có thể giúp việc đó — cho tôi biết bạn muốn gặp ai đó ở trường, trong không gian dành riêng cho thanh thiếu niên, hay qua video call, tôi sẽ chỉ cho bạn các lựa chọn thực tế.' },
  jargon: { en: "Healthcare terms can be confusing on purpose, honestly. Check the Dictionary tab — it turns the legal language into plain English, Spanish, or Chinese.", es: 'Los términos de salud pueden ser confusos a propósito, honestamente. Consulte la pestaña Diccionario — convierte el lenguaje legal en inglés, español o chino sencillo.', zh: '老实说，医疗术语有时故意写得让人困惑。请查看词典标签——它会把法律语言转换成简单易懂的英语、西班牙语或中文。', vi: 'Thành thật mà nói, các thuật ngữ y tế đôi khi cố tình gây khó hiểu. Hãy xem tab Từ Điển — nó chuyển ngôn ngữ pháp lý thành ngôn ngữ đơn giản.' },
  insurance: { en: "Most Medi-Cal mental health care costs $0 for youth. In Find Care, clinics that don't need insurance at all are marked clearly.", es: 'La mayoría de la atención de salud mental de Medi-Cal cuesta $0 para los jóvenes. En Buscar Ayuda, las clínicas que no necesitan seguro están claramente marcadas.', zh: '大多数 Medi-Cal 心理健康服务对青少年是免费的。在"寻找服务"中，不需要保险的诊所都有明确标注。', vi: 'Hầu hết dịch vụ sức khỏe tâm thần Medi-Cal miễn phí cho thanh thiếu niên. Trong Tìm Trợ Giúp, các phòng khám không cần bảo hiểm được đánh dấu rõ ràng.' },
  fallback: { en: "I'm not totally sure I understood that. Try asking about renewing Medi-Cal, finding a clinic, or what a term means — or use the hotlines above for anything urgent.", es: 'No estoy completamente seguro de haber entendido eso. Intente preguntar sobre renovar Medi-Cal, encontrar una clínica, o qué significa un término — o use las líneas de ayuda de arriba para algo urgente.', zh: '我不太确定是否理解了您的问题。您可以问我关于续保 Medi-Cal、寻找诊所，或某个术语的含义——如有紧急情况，请使用上方的求助热线。', vi: 'Tôi không chắc mình đã hiểu đúng. Hãy thử hỏi về việc gia hạn Medi-Cal, tìm phòng khám, hoặc ý nghĩa của một thuật ngữ — hoặc dùng đường dây nóng ở trên nếu khẩn cấp.' },
  crisis: { en: "I'm really glad you told me. I'm not able to help with something this serious — but real people can, right now, for free:", es: 'Me alegra mucho que me lo haya contado. No puedo ayudar con algo tan serio — pero personas reales sí pueden, ahora mismo, gratis:', zh: '很高兴您愿意告诉我。这件事很严重，我无法提供帮助——但真人可以，现在就能免费联系：', vi: 'Tôi rất vui vì bạn đã nói với tôi. Tôi không thể giúp việc nghiêm trọng như vậy — nhưng có người thật có thể, ngay bây giờ, miễn phí:' },
};

/* ================= Helpers ================= */
function planLabel(plan) {
  return { SCFHP: 'Santa Clara Family Health Plan', VHP: 'Valley Health Plan', KAISER: 'Kaiser Permanente', UNSURE: 'Not sure yet' }[plan] || plan;
}

/* ================= Landing page ================= */
document.querySelectorAll('.landing-cta').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('onboarding-overlay').style.display = 'flex';
  });
});

/* ================= Onboarding ================= */
document.querySelectorAll('#ob-lang-row .ob-chip').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#ob-lang-row .ob-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.lang = btn.dataset.lang;
    applyStrings();
  });
});

document.getElementById('ob-submit').addEventListener('click', () => {
  state.location = document.getElementById('ob-location-select').value;
  state.plan = document.getElementById('ob-plan-select').value;
  document.getElementById('onboarding-overlay').style.display = 'none';
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('app-shell').style.display = 'grid';
  refreshEverything();
});

/* ================= Rendering ================= */
function renderProfileBox() {
  document.getElementById('profile-box').innerHTML = `
    📍 <strong>${state.location}</strong><br>
    🩺 <strong>${planLabel(state.plan)}</strong><br>
    <button id="profile-edit-btn-inner">${{ en: 'Change', es: 'Cambiar', zh: '更改', vi: 'Thay đổi' }[state.lang]}</button>
  `;
  document.getElementById('profile-edit-btn-inner').addEventListener('click', () => {
    document.getElementById('onboarding-overlay').style.display = 'flex';
  });
}

function renderJargonTip() {
  const pick = DICTIONARY[Math.floor(Math.random() * DICTIONARY.length)];
  document.getElementById('jargon-of-day').innerHTML = `
    <div class="eyebrow">${{ en: 'TERM OF THE DAY', es: 'TÉRMINO DEL DÍA', zh: '每日术语', vi: 'THUẬT NGỮ TRONG NGÀY' }[state.lang]}</div>
    <div><span class="term">${pick.icon} ${pick.term}:</span> ${pick[state.lang]}</div>
  `;
}

function renderFindCare(filter) {
  filter = filter || 'all';
  const chipRow = document.getElementById('fc-filter-chips');
  chipRow.innerHTML = `
    <button class="chip ${filter === 'all' ? 'active' : ''}" onclick="renderFindCare('all')">${biText('filter_all')}</button>
    <button class="chip ${filter === 'school' ? 'active' : ''}" onclick="renderFindCare('school')">${biText('filter_school')}</button>
    <button class="chip ${filter === 'youth_space' ? 'active' : ''}" onclick="renderFindCare('youth_space')">${biText('filter_youth_space')}</button>
    <button class="chip ${filter === 'telehealth' ? 'active' : ''}" onclick="renderFindCare('telehealth')">${biText('filter_telehealth')}</button>
  `;
  const list = PROVIDERS.filter(p => filter === 'all' || p.tag === filter);
  document.getElementById('fc-provider-list').innerHTML = list.map(p => {
    const matchesPlan = p.acceptsPlans.includes('ANY') ? 'no_insurance' : (p.acceptsPlans.includes(state.plan) ? 'match' : null);
    return `
      <div class="provider-card">
        <div class="provider-top">
          <div class="provider-name">${p.name}</div>
          ${matchesPlan === 'match' ? `<span class="plan-match">${biText('plan_match_badge')}</span>` : ''}
          ${matchesPlan === 'no_insurance' ? `<span class="plan-match">${biText('no_insurance_badge')}</span>` : ''}
        </div>
        ${p.address ? `<div class="provider-address">📍 ${p.address}</div>` : ''}
        <div class="provider-desc ${state.lang === 'zh' ? 'lang-zh' : ''}">${p[state.lang]}</div>
        <div class="provider-actions">
          ${p.phone ? `<a class="btn-tiny" href="tel:${p.phone}">📞 ${biText('call_btn')}</a>` : ''}
          ${p.email ? `<a class="btn-tiny" href="mailto:${p.email}">✉️ ${biText('email_btn')}</a>` : ''}
          ${p.address ? `<a class="btn-tiny" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address)}&travelmode=transit" target="_blank" rel="noopener">🚌 ${biText('transit_btn')}</a>` : ''}
          ${p.address ? `<a class="btn-tiny" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address)}" target="_blank" rel="noopener">🚗 ${biText('driving_btn')}</a>` : ''}
        </div>
      </div>
    `;
  }).join('') + `
    <div class="coverage-note">
      <p>${bi('coverage_note')}</p>
    </div>
  `;
}

/* ---------------- Live nearby search (real Google Places API) ----------------
   This is genuinely functional, not a mockup — it uses the browser's real
   Geolocation API plus Google's real Places API. It requires a Google Maps
   API key (see GOOGLE_MAPS_API_KEY above); until one is set, it explains
   that clearly instead of silently failing. */
let mapsScriptLoading = false;

function loadGoogleMapsScript(callback) {
  if (window.google && window.google.maps && window.google.maps.places) { callback(); return; }
  if (mapsScriptLoading) { setTimeout(() => loadGoogleMapsScript(callback), 300); return; }
  mapsScriptLoading = true;
  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
  script.async = true;
  script.onload = () => { mapsScriptLoading = false; callback(); };
  script.onerror = () => { mapsScriptLoading = false; renderLiveSearchError('maps_search_error_msg'); };
  document.head.appendChild(script);
}

function renderLiveSearchError(stringKey) {
  document.getElementById('live-results').innerHTML = `<div class="coverage-note"><p>${bi(stringKey)}</p></div>`;
}

function renderMapsKeyMissing() {
  document.getElementById('live-results').innerHTML = `
    <div class="maps-key-missing">
      <strong>${biText('maps_key_missing_title')}</strong>
      <p>Get a free key at <code>console.cloud.google.com</code> → enable "Places API" and "Maps JavaScript API" → Credentials → Create API key. Then set <code>GOOGLE_MAPS_API_KEY</code> near the top of app.js.</p>
    </div>
  `;
}

function renderLiveResults(results) {
  if (!results || results.length === 0) {
    renderLiveSearchError('no_results_msg');
    return;
  }
  document.getElementById('live-results').innerHTML = `
    ${results.slice(0, 8).map(place => `
      <div class="live-result-card">
        <div class="lr-name">${place.name}</div>
        <div class="lr-meta">${place.vicinity || ''} ${place.rating ? `· <span class="lr-rating">★ ${place.rating}</span>` : ''}</div>
        <a class="btn-tiny" href="https://www.google.com/maps/place/?q=place_id:${place.place_id}" target="_blank" rel="noopener">🧭 ${biText('view_on_maps_btn')}</a>
      </div>
    `).join('')}
  `;
}

function findNearbyOnGoogleMaps() {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
    renderMapsKeyMissing();
    return;
  }
  if (!navigator.geolocation) {
    renderLiveSearchError('location_error_msg');
    return;
  }
  document.getElementById('live-results').innerHTML = `<p class="preview-desc">${bi('finding_location_msg')}</p>`;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      document.getElementById('live-results').innerHTML = `<p class="preview-desc">${bi('searching_nearby_msg')}</p>`;
      loadGoogleMapsScript(() => {
        const service = new google.maps.places.PlacesService(document.createElement('div'));
        service.nearbySearch({
          location: { lat: latitude, lng: longitude },
          radius: 24000, // ~15 miles
          keyword: 'mental health counseling therapist teen',
        }, (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK) {
            renderLiveResults(results);
          } else {
            renderLiveSearchError('maps_search_error_msg');
          }
        });
      });
    },
    () => { renderLiveSearchError('location_error_msg'); }
  );
}

document.getElementById('find-nearby-btn').addEventListener('click', findNearbyOnGoogleMaps);

function renderChecklist() {
  const list = document.getElementById('checklist-items');
  list.innerHTML = CHECKLIST.map(step => {
    const done = !!checklistState[step.id];
    const t = step[state.lang];
    return `
      <div class="checklist-item ${done ? 'done' : ''}">
        <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleChecklistItem('${step.id}')">
        <div>
          <div class="step-title">${t.t}</div>
          <div class="step-desc">${t.d}</div>
        </div>
      </div>
    `;
  }).join('');
  const doneCount = CHECKLIST.filter(s => checklistState[s.id]).length;
  document.getElementById('progress-fill').style.width = `${(doneCount / CHECKLIST.length) * 100}%`;
  document.getElementById('alert-demo-text').innerHTML = bi('alert_demo_text');
}

function toggleChecklistItem(id) {
  checklistState[id] = !checklistState[id];
  renderChecklist();
}

document.getElementById('alert-demo-btn').addEventListener('click', () => {
  const title = STRINGS.alert_notif_title[state.lang];
  const body = STRINGS.alert_notif_body[state.lang];
  if (typeof Notification !== 'undefined') {
    if (Notification.permission === 'granted') {
      new Notification(title, { body });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') new Notification(title, { body });
        else alert(`${title}: ${body}`);
      });
    } else {
      alert(`${title}: ${body}`);
    }
  } else {
    alert(`${title}: ${body}`);
  }
});

function renderDictionary(filterText) {
  filterText = (filterText || '').toLowerCase();
  const list = DICTIONARY.filter(d => d.term.toLowerCase().includes(filterText));
  document.getElementById('dict-list').innerHTML = list.map((d, i) => `
    <div class="dict-term" onclick="this.classList.toggle('open')">
      <span class="caret">▾</span>
      <span class="official">${d.icon} ${d.term}</span>
      <div class="plain ${state.lang === 'zh' ? 'lang-zh' : ''}">${d[state.lang]}</div>
    </div>
  `).join('') || `<div class="empty-state">${{ en: 'No terms match.', es: 'No hay términos que coincidan.', zh: '没有匹配的术语。', vi: 'Không có thuật ngữ phù hợp.' }[state.lang]}</div>`;
}

document.getElementById('dict-search').addEventListener('input', (e) => renderDictionary(e.target.value));

/* ---------------- Chatbot rendering ---------------- */
let CHAT_LOG = [];

function renderChat() {
  const box = document.getElementById('chat-messages');
  box.innerHTML = CHAT_LOG.map(m => `
    <div class="chat-bubble ${m.role === 'user' ? 'user' : (m.crisis ? 'crisis-response' : 'bot')} ${state.lang === 'zh' ? 'lang-zh' : ''}">${m.text}</div>
  `).join('');
  box.scrollTop = box.scrollHeight;

  document.getElementById('chat-suggestions').innerHTML = [
    { en: 'How do I renew?', es: '¿Cómo renuevo?', zh: '我该如何续保？', vi: 'Làm sao để gia hạn?' },
    { en: 'Find a therapist', es: 'Buscar un terapeuta', zh: '寻找心理咨询师', vi: 'Tìm chuyên gia tâm lý' },
    { en: 'What is EPSDT?', es: '¿Qué es EPSDT?', zh: 'EPSDT是什么？', vi: 'EPSDT là gì?' },
  ].map(s => `<button class="chat-suggestion" onclick="sendChatMessage(${JSON.stringify(s[state.lang])})">${s[state.lang]}</button>`).join('');
}

function sendChatMessage(text) {
  if (!text || !text.trim()) return;
  CHAT_LOG.push({ role: 'user', text });
  const intent = detectChatIntent(text);
  if (intent === 'crisis') {
    CHAT_LOG.push({
      role: 'bot', crisis: true,
      text: `${BOT_REPLIES.crisis[state.lang]}<br><br>
        📞 <a href="tel:988">${biText('crisis_988_btn')}</a><br>
        💬 <a href="sms:988">${biText('crisis_988_text_btn')}</a><br>
        📞 <a href="tel:8008435200">${biText('crisis_cycl_btn')} (1-800-843-5200)</a>`,
    });
  } else {
    const reply = BOT_REPLIES[intent] || BOT_REPLIES.fallback;
    CHAT_LOG.push({ role: 'bot', text: reply[state.lang] });
  }
  renderChat();
}

document.getElementById('chat-send').addEventListener('click', () => {
  const input = document.getElementById('chat-input');
  sendChatMessage(input.value);
  input.value = '';
});
document.getElementById('chat-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('chat-send').click();
});

/* ---------------- Voice input (real Web Speech API, not a mockup) ----------------
   Supported in Chrome, Edge, and Safari; not in Firefox. Requires HTTPS or
   localhost (won't work opened directly as a file:// URL in most browsers) —
   that's why Live Server / localhost matters here, not just double-clicking
   index.html. Gracefully disables itself if the browser doesn't support it. */
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = document.getElementById('chat-mic-btn');
const RECOGNITION_LANG = { en: 'en-US', es: 'es-US', zh: 'zh-CN', vi: 'vi-VN' };

if (!SpeechRecognitionAPI) {
  micBtn.classList.add('unsupported');
  micBtn.title = 'Voice input not supported in this browser';
  micBtn.addEventListener('click', () => alert(biText('mic_unsupported')));
} else {
  const recognition = new SpeechRecognitionAPI();
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  micBtn.addEventListener('click', () => {
    if (micBtn.classList.contains('listening')) {
      recognition.stop();
      return;
    }
    recognition.lang = RECOGNITION_LANG[state.lang] || 'en-US';
    try {
      recognition.start();
      micBtn.classList.add('listening');
    } catch (err) {
      // start() throws if already running — ignore.
    }
  });

  recognition.addEventListener('result', (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById('chat-input').value = transcript;
  });

  recognition.addEventListener('end', () => {
    micBtn.classList.remove('listening');
  });

  recognition.addEventListener('error', () => {
    micBtn.classList.remove('listening');
  });
}

/* ================= View / lang switching ================= */
function setView(view) {
  state.view = view;
  document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
  document.getElementById('view-' + view).style.display = 'block';
  document.querySelectorAll('.nav-item, .quick-card').forEach(n => n.classList.toggle('active', n.dataset.view === view));
}

function setLang(lang) {
  state.lang = lang;
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  refreshEverything();
}

// Renders a live preview of a sidebar section directly on the Home tab,
// using the same real data as the full section — not separate/fake content.
function renderHomeTabPreview(tab) {
  const box = document.getElementById('home-tab-preview');
  if (tab === 'find-care') {
    const picks = PROVIDERS.slice(0, 2);
    box.innerHTML = `
      <p class="preview-desc">${bi('fc_sub')}</p>
      ${picks.map(p => `
        <div class="provider-card">
          <div class="provider-top"><div class="provider-name">${p.name}</div></div>
          ${p.address ? `<div class="provider-address">📍 ${p.address}</div>` : ''}
          <div class="provider-desc ${state.lang === 'zh' ? 'lang-zh' : ''}">${p[state.lang]}</div>
        </div>
      `).join('')}
      <button class="btn-primary" onclick="setView('find-care')">${biText('preview_go_find_care')}</button>
    `;
  } else if (tab === 'renewal') {
    const doneCount = CHECKLIST.filter(s => checklistState[s.id]).length;
    box.innerHTML = `
      <p class="preview-desc">${bi('rt_sub')}</p>
      <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${(doneCount / CHECKLIST.length) * 100}%"></div></div>
      ${CHECKLIST.slice(0, 2).map(step => `
        <div class="checklist-item ${checklistState[step.id] ? 'done' : ''}">
          <input type="checkbox" disabled ${checklistState[step.id] ? 'checked' : ''}>
          <div><div class="step-title">${step[state.lang].t}</div></div>
        </div>
      `).join('')}
      <button class="btn-primary" style="margin-top:10px;" onclick="setView('renewal')">${biText('preview_go_renewal')}</button>
    `;
  } else if (tab === 'dictionary') {
    const picks = DICTIONARY.slice(0, 2);
    box.innerHTML = `
      <p class="preview-desc">${bi('dict_sub')}</p>
      ${picks.map(d => `
        <div class="dict-term open">
          <span class="official">${d.icon} ${d.term}</span>
          <div class="plain ${state.lang === 'zh' ? 'lang-zh' : ''}">${d[state.lang]}</div>
        </div>
      `).join('')}
      <button class="btn-primary" style="margin-top:10px;" onclick="setView('dictionary')">${biText('preview_go_dictionary')}</button>
    `;
  } else if (tab === 'help-now') {
    box.innerHTML = `
      <p class="preview-desc">${bi('help_sub')}</p>
      <div class="crisis-buttons">
        <a class="crisis-btn" href="tel:988">📞 ${biText('crisis_988_btn')}</a>
        <a class="crisis-btn secondary" href="tel:8008435200">📞 ${biText('crisis_cycl_btn')}</a>
      </div>
      <button class="btn-primary" style="margin-top:14px;" onclick="setView('help-now')">${biText('preview_go_help')}</button>
    `;
  }
}

document.querySelectorAll('#home-tab-row .home-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#home-tab-row .home-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderHomeTabPreview(btn.dataset.tab);
  });
});

function refreshEverything() {
  applyStrings();
  renderProfileBox();
  renderJargonTip();
  renderFindCare('all');
  renderChecklist();
  renderDictionary(document.getElementById('dict-search').value);
  renderChat();
  const activeTab = document.querySelector('#home-tab-row .home-tab.active');
  renderHomeTabPreview(activeTab ? activeTab.dataset.tab : 'find-care');
}

/* ================= Wire up nav ================= */
document.querySelectorAll('.nav-item, .quick-card').forEach(btn => {
  btn.addEventListener('click', () => setView(btn.dataset.view));
});
document.querySelectorAll('[data-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
});

/* ================= Init ================= */
CHAT_LOG.push({ role: 'bot', text: STRINGS.chat_greeting[state.lang] });
refreshEverything();
