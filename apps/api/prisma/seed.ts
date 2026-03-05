import { PrismaClient, Role, CaseStatus, MeasurementType, MatchType, ResponseType, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('開始建立種子資料...');

  // ==================== Users ====================
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@ptshb.gov.tw' },
      update: {},
      create: {
        email: 'admin@ptshb.gov.tw',
        name: '系統管理員',
        password: adminPassword,
        role: Role.ADMIN,
        permissions: ['business_window', 'health_education', 'bsrs_scale', 'medical_info', 'chatbot', 'system_info'],
      },
    }),
    prisma.user.upsert({
      where: { email: 'riya@ptshb.gov.tw' },
      update: {},
      create: {
        email: 'riya@ptshb.gov.tw',
        name: '健康益友 Riya',
        password: userPassword,
        role: Role.ORGANIZATION_STAFF,
        permissions: ['health_education', 'medical_info', 'chatbot'],
      },
    }),
    prisma.user.upsert({
      where: { email: 'pharmacist@ptshb.gov.tw' },
      update: {},
      create: {
        email: 'pharmacist@ptshb.gov.tw',
        name: '行動藥師管理員',
        password: userPassword,
        role: Role.ORGANIZATION_STAFF,
        permissions: ['business_window', 'bsrs_scale'],
      },
    }),
    prisma.user.upsert({
      where: { email: 'zhang@example.com' },
      update: {},
      create: {
        email: 'zhang@example.com',
        name: '張貞伶',
        password: userPassword,
        role: Role.DEPARTMENT_STAFF,
        permissions: [],
      },
    }),
    prisma.user.upsert({
      where: { email: 'zhuang@example.com' },
      update: {},
      create: {
        email: 'zhuang@example.com',
        name: '莊秋莉',
        password: userPassword,
        role: Role.DEPARTMENT_STAFF,
        permissions: [],
      },
    }),
    prisma.user.upsert({
      where: { email: 'xu@example.com' },
      update: {},
      create: {
        email: 'xu@example.com',
        name: '許蕙文',
        password: userPassword,
        role: Role.DEPARTMENT_STAFF,
        permissions: [],
      },
    }),
    prisma.user.upsert({
      where: { email: 'chen@example.com' },
      update: {},
      create: {
        email: 'chen@example.com',
        name: '陳雅美',
        password: userPassword,
        role: Role.DEPARTMENT_STAFF,
        permissions: [],
      },
    }),
    prisma.user.upsert({
      where: { email: 'li@example.com' },
      update: {},
      create: {
        email: 'li@example.com',
        name: '李明華',
        password: userPassword,
        role: Role.DEPARTMENT_STAFF,
        permissions: [],
      },
    }),
  ]);

  console.log(`已建立 ${users.length} 位使用者`);

  // ==================== Organizations ====================
  const organizations = await Promise.all([
    prisma.organization.upsert({
      where: { id: 'org-health-bureau' },
      update: {},
      create: { id: 'org-health-bureau', name: '屏東縣衛生局', serviceTypes: ['居醫', '居護', '藥事', '心理'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-christian-hospital' },
      update: {},
      create: { id: 'org-christian-hospital', name: '屏東基督教醫院', serviceTypes: ['居醫', '牙醫', '營養', '復能'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-nutrition' },
      update: {},
      create: { id: 'org-nutrition', name: '保健營養組', serviceTypes: ['營養', '長照'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-pharmacy' },
      update: {},
      create: { id: 'org-pharmacy', name: '藥事服務組', serviceTypes: ['藥事'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-home-care' },
      update: {},
      create: { id: 'org-home-care', name: '居家醫療組', serviceTypes: ['居醫', '居護'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-psychology' },
      update: {},
      create: { id: 'org-psychology', name: '心理諮商組', serviceTypes: ['心理'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-nursing' },
      update: {},
      create: { id: 'org-nursing', name: '居家護理組', serviceTypes: ['居護', '長照'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-rehab' },
      update: {},
      create: { id: 'org-rehab', name: '行動復能', serviceTypes: ['復能'] },
    }),
    prisma.organization.upsert({
      where: { id: 'org-dental' },
      update: {},
      create: { id: 'org-dental', name: '到宅牙醫', serviceTypes: ['牙醫'] },
    }),
  ]);

  console.log(`已建立 ${organizations.length} 個業務組別`);

  // ==================== Cases ====================
  const caseData = [
    { status: CaseStatus.PENDING, serviceType: '居醫', applicantName: '王小明', clientName: '王大明', clientGender: '男' },
    { status: CaseStatus.PENDING, serviceType: '居護', applicantName: '李小花', clientName: '李老太', clientGender: '女' },
    { status: CaseStatus.DESIGNATED, serviceType: '藥事', applicantName: '張三', clientName: '張爺爺', clientGender: '男', assignedOrgId: 'org-pharmacy' },
    { status: CaseStatus.DESIGNATED, serviceType: '牙醫', applicantName: '陳美玲', clientName: '陳老先生', clientGender: '男', assignedOrgId: 'org-dental' },
    { status: CaseStatus.ACCEPTED, serviceType: '營養', applicantName: '林志明', clientName: '林阿嬤', clientGender: '女', assignedOrgId: 'org-nutrition' },
    { status: CaseStatus.ACCEPTED, serviceType: '心理', applicantName: '黃曉芬', clientName: '黃先生', clientGender: '男', assignedOrgId: 'org-psychology' },
    { status: CaseStatus.ACCEPTED, serviceType: '復能', applicantName: '劉家豪', clientName: '劉太太', clientGender: '女', assignedOrgId: 'org-rehab' },
    { status: CaseStatus.CLOSED, serviceType: '居醫', applicantName: '吳建國', clientName: '吳老先生', clientGender: '男', assignedOrgId: 'org-home-care' },
    { status: CaseStatus.CLOSED, serviceType: '居護', applicantName: '鄭雅琪', clientName: '鄭阿姨', clientGender: '女', assignedOrgId: 'org-nursing' },
    { status: CaseStatus.INELIGIBLE, serviceType: '長照', applicantName: '謝明德', clientName: '謝先生', clientGender: '男' },
    { status: CaseStatus.NO_NEED, serviceType: '藥事', applicantName: '周淑芬', clientName: '周女士', clientGender: '女' },
    { status: CaseStatus.DECEASED, serviceType: '居醫', applicantName: '趙建中', clientName: '趙老先生', clientGender: '男' },
  ];

  for (let i = 0; i < caseData.length; i++) {
    const c = caseData[i];
    await prisma.case.upsert({
      where: { id: `case-${i + 1}` },
      update: {},
      create: {
        id: `case-${i + 1}`,
        status: c.status,
        serviceType: c.serviceType,
        assignedOrgId: c.assignedOrgId || null,
        assignedAt: c.assignedOrgId ? new Date() : null,
        applicantName: c.applicantName,
        applicantOrg: '屏東縣衛生局',
        applicantTitle: '護理師',
        applicantPhone: '08-7320415',
        clientName: c.clientName,
        clientGender: c.clientGender,
        clientIdNumber: `A${100000000 + i}`,
        clientBirthday: new Date(1940 + Math.floor(Math.random() * 40), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        clientAddress: `屏東縣屏東市自由路${100 + i}號`,
        hasTube: Math.random() > 0.7,
        tubeType: Math.random() > 0.7 ? '鼻胃管' : null,
        caregiverName: `照護者${i + 1}`,
        caregiverRelation: ['子女', '配偶', '看護'][Math.floor(Math.random() * 3)],
      },
    });
  }

  console.log(`已建立 ${caseData.length} 筆案件`);

  // ==================== Medical Organizations ====================
  const medOrgData = [
    { type: '醫院', name: '屏東基督教醫院', address: '屏東縣屏東市大連路60號', phone: '08-7368686', vaccines: ['流感疫苗', '新冠肺炎疫苗', '肺炎鏈球菌疫苗'], services: ['戒菸', '成人健檢之醫療院所'] },
    { type: '醫院', name: '屏東榮民總醫院', address: '屏東縣內埔鄉龍潭村昭勝路安平1號', phone: '08-7557000', vaccines: ['流感疫苗', '新冠肺炎疫苗'], services: ['戒菸', 'ICOPE評估醫事單位'] },
    { type: '醫院', name: '安泰醫療社團法人安泰醫院', address: '屏東縣東港鎮中正路一段210號', phone: '08-8329966', vaccines: ['流感疫苗', '肺炎鏈球菌疫苗'], services: ['成人健檢之醫療院所'] },
    { type: '衛生所', name: '屏東市衛生所', address: '屏東縣屏東市自由路467號', phone: '08-7320415', vaccines: ['卡介苗', '常規疫苗', 'HPV公費疫苗'], services: ['代謝症候群防治機構'] },
    { type: '衛生所', name: '潮州鎮衛生所', address: '屏東縣潮州鎮光華里文化路95號', phone: '08-7882084', vaccines: ['卡介苗', '常規疫苗', 'HPV公費疫苗'], services: ['代謝症候群防治機構'] },
    { type: '衛生所', name: '東港鎮衛生所', address: '屏東縣東港鎮中正路一段49號', phone: '08-8322434', vaccines: ['常規疫苗', '流感疫苗'], services: ['成人健檢之醫療院所'] },
    { type: '西醫', name: '陳內科診所', address: '屏東縣屏東市民生路88號', phone: '08-7326688', vaccines: ['流感疫苗'], services: ['戒菸'] },
    { type: '西醫', name: '林耳鼻喉科診所', address: '屏東縣屏東市中正路155號', phone: '08-7335577', vaccines: ['流感疫苗'], services: [] },
    { type: '中醫', name: '明德中醫診所', address: '屏東縣屏東市民族路200號', phone: '08-7324455', vaccines: [], services: [] },
    { type: '中醫', name: '仁心中醫診所', address: '屏東縣潮州鎮延平路123號', phone: '08-7881234', vaccines: [], services: [] },
    { type: '牙醫', name: '健康牙醫診所', address: '屏東縣屏東市自由路300號', phone: '08-7327788', vaccines: [], services: [] },
    { type: '牙醫', name: '潮州牙醫診所', address: '屏東縣潮州鎮新生路50號', phone: '08-7885566', vaccines: [], services: [] },
    { type: '藥局', name: '康是美藥局屏東店', address: '屏東縣屏東市民生路120號', phone: '08-7329900', vaccines: ['流感疫苗'], services: [] },
    { type: '藥局', name: '大樹藥局潮州店', address: '屏東縣潮州鎮延平路88號', phone: '08-7883344', vaccines: ['流感疫苗'], services: [] },
    { type: '中心', name: '屏東縣社區心理衛生中心', address: '屏東縣屏東市自由路272號', phone: '08-7370123', vaccines: [], services: ['ICOPE評估醫事單位'] },
  ];

  for (let i = 0; i < medOrgData.length; i++) {
    const m = medOrgData[i];
    await prisma.medicalOrganization.upsert({
      where: { id: `med-org-${i + 1}` },
      update: {},
      create: {
        id: `med-org-${i + 1}`,
        name: m.name,
        type: m.type,
        address: m.address,
        phone: m.phone,
        vaccines: m.vaccines,
        services: m.services,
      },
    });
  }

  console.log(`已建立 ${medOrgData.length} 個醫療機構`);

  // ==================== Content Categories & Articles ====================
  const categories = [
    { id: 'cat-chronic', name: '慢性病預防', children: [
      { id: 'cat-diabetes', name: '糖尿病' },
      { id: 'cat-hypertension', name: '高血壓' },
      { id: 'cat-heart', name: '心臟病' },
    ]},
    { id: 'cat-infectious', name: '傳染病防治', children: [
      { id: 'cat-flu', name: '流感' },
      { id: 'cat-covid', name: '新冠肺炎' },
      { id: 'cat-dengue', name: '登革熱' },
    ]},
    { id: 'cat-nutrition', name: '營養健康', children: [
      { id: 'cat-diet', name: '健康飲食' },
      { id: 'cat-weight', name: '體重管理' },
    ]},
    { id: 'cat-mental', name: '心理健康', children: [
      { id: 'cat-stress', name: '壓力調適' },
      { id: 'cat-sleep', name: '睡眠健康' },
    ]},
    { id: 'cat-elderly', name: '長者照護', children: [
      { id: 'cat-fall', name: '跌倒預防' },
      { id: 'cat-dementia', name: '失智症' },
    ]},
  ];

  for (const cat of categories) {
    await prisma.contentCategory.upsert({
      where: { id: cat.id },
      update: {},
      create: { id: cat.id, name: cat.name },
    });
    for (const child of cat.children || []) {
      await prisma.contentCategory.upsert({
        where: { id: child.id },
        update: {},
        create: { id: child.id, name: child.name, parentId: cat.id },
      });
    }
  }

  console.log('已建立衛教分類');

  const articles = [
    { id: 'art-1', categoryId: 'cat-diabetes', title: '認識糖尿病：症狀、預防與日常照護', content: '糖尿病是一種慢性代謝疾病，主要特徵是血糖過高。常見症狀包括多飲、多尿、體重減輕等。預防糖尿病的關鍵在於維持健康體重、規律運動和均衡飲食。日常照護包括定期監測血糖、按時服藥、注意足部護理等。' },
    { id: 'art-2', categoryId: 'cat-hypertension', title: '高血壓防治指南', content: '高血壓是心血管疾病的主要風險因素。建議成年人每年至少測量一次血壓。預防高血壓的方法包括：減少鈉鹽攝取、戒菸限酒、維持理想體重、規律運動等。如已確診，應遵醫囑服藥並定期追蹤。' },
    { id: 'art-3', categoryId: 'cat-flu', title: '流感疫苗接種須知', content: '流感疫苗是預防流感最有效的方法。建議高風險族群如65歲以上長者、慢性病患者、孕婦等優先接種。接種後約2週產生保護力，保護效果約6個月至1年。接種後可能有輕微副作用如注射部位疼痛、輕微發燒等，通常1-2天內消退。' },
    { id: 'art-4', categoryId: 'cat-covid', title: '新冠肺炎最新防疫資訊', content: '新冠肺炎防疫措施包括：接種疫苗、勤洗手、戴口罩、保持社交距離。若出現發燒、咳嗽、呼吸困難等症狀，請儘速就醫並告知旅遊史、接觸史。居家隔離期間請遵守相關規定。' },
    { id: 'art-5', categoryId: 'cat-diet', title: '均衡飲食的原則', content: '均衡飲食是維持健康的基礎。建議每日攝取六大類食物：全穀雜糧、豆魚蛋肉、乳品、蔬菜、水果、油脂與堅果種子。減少加工食品、含糖飲料和高鈉食品的攝取。多吃新鮮蔬果，選擇優質蛋白質來源。' },
    { id: 'art-6', categoryId: 'cat-stress', title: '如何有效管理壓力', content: '壓力管理對身心健康非常重要。建議方法包括：規律運動、充足睡眠、深呼吸放鬆、培養興趣嗜好、與親友交流、適時尋求專業協助。若壓力持續影響生活，建議諮詢心理專業人員。' },
    { id: 'art-7', categoryId: 'cat-fall', title: '長者跌倒預防指南', content: '跌倒是長者常見的意外事故，可能造成骨折等嚴重後果。預防措施包括：改善居家環境（如增加照明、移除障礙物、安裝扶手）、規律運動增強肌力和平衡、定期視力檢查、謹慎使用藥物、穿著合適鞋子等。' },
    { id: 'art-8', categoryId: 'cat-dementia', title: '失智症早期徵兆與照護', content: '失智症早期徵兆包括：記憶力減退影響日常生活、計劃或解決問題困難、無法完成熟悉的任務、時間或地點混淆等。照護者應保持耐心，營造安全環境，維持規律作息，並善用社會資源如日照中心、喘息服務等。' },
  ];

  for (const art of articles) {
    await prisma.article.upsert({
      where: { id: art.id },
      update: {},
      create: art,
    });
  }

  console.log(`已建立 ${articles.length} 篇衛教文章`);

  // ==================== Chatbot Rules ====================
  const chatbotRules = [
    { id: 'rule-greeting', keywords: ['你好', '哈囉', 'Hi', '嗨', '早安', '午安', '晚安'], priority: 1, responses: ['您好！我是屏東縣衛生局的智慧客服，請問有什麼可以幫您的嗎？'] },
    { id: 'rule-vaccine', keywords: ['疫苗', '打針', '接種'], priority: 2, responses: ['關於疫苗接種，您可以前往各衛生所或合作醫療院所進行施打。', '需要查詢哪種疫苗的接種地點嗎？'] },
    { id: 'rule-clinic', keywords: ['診所', '醫院', '看診', '掛號'], priority: 3, responses: ['您可以使用就醫資訊查詢功能，找到附近的醫療機構。', '請問您要查詢哪個區域的醫療院所？'] },
    { id: 'rule-flu', keywords: ['流感', '感冒', '發燒'], priority: 4, responses: ['流感季節請注意保暖、勤洗手。若有發燒症狀，建議儘速就醫。', '65歲以上長者及慢性病患者建議接種流感疫苗。'] },
    { id: 'rule-covid', keywords: ['新冠', 'COVID', '確診', '隔離'], priority: 5, responses: ['如有新冠肺炎相關問題，請撥打1922防疫專線。', '請遵守最新防疫規定，出現症狀時儘速就醫。'] },
    { id: 'rule-longterm', keywords: ['長照', '居家照護', '看護'], priority: 6, responses: ['長照服務申請請撥打1966長照專線。', '我們也有提供居家醫療、居家護理等服務。'] },
    { id: 'rule-mental', keywords: ['心理', '憂鬱', '焦慮', '壓力'], priority: 7, responses: ['心理健康很重要！如需協助，可撥打安心專線 1925。', '屏東縣社區心理衛生中心也提供諮詢服務。'] },
    { id: 'rule-thanks', keywords: ['謝謝', '感謝', '多謝'], priority: 99, responses: ['不客氣！很高興能幫到您。', '如有其他問題，歡迎隨時詢問！'] },
    { id: 'rule-bye', keywords: ['掰掰', '再見', '拜拜', 'bye'], priority: 99, responses: ['再見！祝您身體健康！', '有任何問題歡迎再來詢問喔！'] },
  ];

  for (const rule of chatbotRules) {
    await prisma.chatbotRule.upsert({
      where: { id: rule.id },
      update: {},
      create: {
        id: rule.id,
        keywords: rule.keywords,
        priority: rule.priority,
        matchType: MatchType.PARTIAL,
        isEnabled: true,
        responses: {
          create: rule.responses.map((content, i) => ({
            type: ResponseType.TEXT,
            content,
            order: i,
          })),
        },
      },
    });
  }

  console.log(`已建立 ${chatbotRules.length} 條聊天機器人規則`);

  // ==================== BSRS Records ====================
  const bsrsData = [
    { userId: users[3].id, q1: 1, q2: 1, q3: 0, q4: 1, q5: 0, q6: null, totalScore: 3, riskLevel: '正常' },
    { userId: users[4].id, q1: 2, q2: 2, q3: 1, q4: 2, q5: 1, q6: 0, totalScore: 8, riskLevel: '輕度' },
    { userId: users[5].id, q1: 3, q2: 3, q3: 2, q4: 3, q5: 2, q6: 1, totalScore: 13, riskLevel: '中度' },
    { userId: users[6].id, q1: 4, q2: 4, q3: 3, q4: 4, q5: 3, q6: 2, totalScore: 18, riskLevel: '重度' },
    { userId: users[7].id, q1: 0, q2: 1, q3: 0, q4: 0, q5: 0, q6: null, totalScore: 1, riskLevel: '正常' },
  ];

  for (let i = 0; i < bsrsData.length; i++) {
    const b = bsrsData[i];
    await prisma.bSRSRecord.create({
      data: {
        userId: b.userId,
        q1: b.q1,
        q2: b.q2,
        q3: b.q3,
        q4: b.q4,
        q5: b.q5,
        q6: b.q6,
        totalScore: b.totalScore,
        riskLevel: b.riskLevel,
      },
    });
  }

  console.log(`已建立 ${bsrsData.length} 筆 BSRS 紀錄`);

  // ==================== Physiological Measurements ====================
  const measurementData = [];
  for (const user of users.slice(3)) {
    // Blood Pressure
    for (let i = 0; i < 5; i++) {
      measurementData.push({
        userId: user.id,
        type: MeasurementType.BLOOD_PRESSURE,
        value: 110 + Math.random() * 30,
        value2: 70 + Math.random() * 20,
        unit: 'mmHg',
        measuredAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      });
    }
    // Blood Sugar
    for (let i = 0; i < 3; i++) {
      measurementData.push({
        userId: user.id,
        type: MeasurementType.BLOOD_SUGAR,
        value: 80 + Math.random() * 40,
        unit: 'mg/dL',
        measuredAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      });
    }
    // Body Temperature
    measurementData.push({
      userId: user.id,
      type: MeasurementType.BODY_TEMP,
      value: 36 + Math.random() * 1.5,
      unit: '°C',
      measuredAt: new Date(),
    });
    // Pulse
    measurementData.push({
      userId: user.id,
      type: MeasurementType.PULSE,
      value: 60 + Math.random() * 40,
      unit: 'bpm',
      measuredAt: new Date(),
    });
    // Blood Oxygen
    measurementData.push({
      userId: user.id,
      type: MeasurementType.BLOOD_OXYGEN,
      value: 95 + Math.random() * 5,
      unit: '%',
      measuredAt: new Date(),
    });
  }

  for (const m of measurementData) {
    await prisma.physiologicalMeasurement.create({ data: m });
  }

  console.log(`已建立 ${measurementData.length} 筆生理量測資料`);

  // ==================== Contact Info ====================
  const contacts = [
    { department: '衛生局綜合規劃科', services: ['一般諮詢', '意見反映'], phone: '08-7370002' },
    { department: '衛生局疾病管制科', services: ['傳染病通報', '疫苗接種'], phone: '08-7370003' },
    { department: '衛生局醫政科', services: ['醫療機構管理', '醫事人員'], phone: '08-7370004' },
    { department: '衛生局長期照護科', services: ['長照服務', '居家照護'], phone: '08-7370005' },
    { department: '社區心理衛生中心', services: ['心理諮詢', '心理健康'], phone: '08-7370123' },
  ];

  for (let i = 0; i < contacts.length; i++) {
    const c = contacts[i];
    await prisma.contactInfo.upsert({
      where: { id: `contact-${i + 1}` },
      update: {},
      create: {
        id: `contact-${i + 1}`,
        department: c.department,
        services: c.services,
        phone: c.phone,
        order: i,
      },
    });
  }

  console.log(`已建立 ${contacts.length} 筆聯絡資訊`);

  // ==================== Satisfaction Surveys ====================
  const satisfactionQuestions = [
    '本次服務符合本身之需求',
    '服務過程感受到被尊重',
    '工作人員所提供之服務滿意度',
    '對於服務過程有疑慮可獲得適當的解答',
  ];

  const closedCases = await prisma.case.findMany({ where: { status: CaseStatus.CLOSED } });
  for (const c of closedCases) {
    for (const q of satisfactionQuestions) {
      await prisma.satisfactionSurvey.create({
        data: {
          caseId: c.id,
          question: q,
          score: 4 + Math.floor(Math.random() * 2), // 4 or 5
        },
      });
    }
  }

  console.log('已建立滿意度調查資料');

  // ==================== Audit Logs ====================
  const admin = users[0];
  await prisma.auditLog.createMany({
    data: [
      { operatorId: admin.id, action: 'UPDATE', tableName: 'cases', recordId: 'case-1', oldData: { status: 'PENDING' }, newData: { status: 'ACCEPTED' } },
      { operatorId: admin.id, action: 'UPDATE', tableName: 'users', recordId: users[3].id, oldData: { name: '舊名稱' }, newData: { name: '張貞伶' } },
      { operatorId: admin.id, action: 'CREATE', tableName: 'articles', recordId: 'art-1', oldData: Prisma.JsonNull, newData: { title: '認識糖尿病' } },
      { operatorId: admin.id, action: 'UPDATE', tableName: 'medicalOrganizations', recordId: 'med-org-1', oldData: { phone: '舊電話' }, newData: { phone: '08-7368686' } },
      { operatorId: admin.id, action: 'DELETE', tableName: 'chatbotRules', recordId: 'old-rule', oldData: { keywords: ['測試'] }, newData: Prisma.JsonNull },
    ],
  });

  console.log('已建立 5 筆系統編輯紀錄');

  console.log('\n========================================');
  console.log('種子資料建立完成！');
  console.log('========================================');
  console.log('\n預設管理員帳號：');
  console.log('  帳號: admin@ptshb.gov.tw');
  console.log('  密碼: admin123');
  console.log('\n請登入後立即修改密碼！');
}

main()
  .catch((e) => {
    console.error('種子資料建立失敗:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
