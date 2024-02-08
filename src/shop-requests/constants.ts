import { IraqiProvinces } from "@app/enums";

export const cityCoordinates: Map<IraqiProvinces, LatLng> = new Map();
cityCoordinates.set(IraqiProvinces.Baghdad, {
  lat: 33.315704719395015,
  lng: 44.36607258518763,
});
cityCoordinates.set(IraqiProvinces.Ninawa, {
  lat: 36.34897441454705,
  lng: 43.1570691629126,
});
cityCoordinates.set(IraqiProvinces.Basrah, {
  lat: 30.52625809000663,
  lng: 47.774336976643895,
});
cityCoordinates.set(IraqiProvinces.SalahAlDin, {
  lat: 36.385674178396954,
  lng: 44.19582660623445,
});
cityCoordinates.set(IraqiProvinces.Duhok, {
  lat: 36.86310980876992,
  lng: 42.98875491960856,
});
cityCoordinates.set(IraqiProvinces.Erbil, {
  lat: 36.189388191071565,
  lng: 44.00800251924019,
});
cityCoordinates.set(IraqiProvinces.Sulaymaniyah, {
  lat: 35.555641499098066,
  lng: 45.43481266718799,
});
cityCoordinates.set(IraqiProvinces.Diyala, {
  lat: 33.75156062291617,
  lng: 44.60861072781584,
});
cityCoordinates.set(IraqiProvinces.Wasit, {
  lat: 32.515535654462546,
  lng: 45.815407563300994,
});
cityCoordinates.set(IraqiProvinces.Mayssan, {
  lat: 31.837647857199457,
  lng: 47.14170832507664,
});
cityCoordinates.set(IraqiProvinces.ThiQar, {
  lat: 31.05135131003509,
  lng: 46.25692469792157,
});
cityCoordinates.set(IraqiProvinces.Muthanna, {
  lat: 31.318451826472135,
  lng: 45.2798521168432,
});
cityCoordinates.set(IraqiProvinces.Babil, {
  lat: 32.47349362093899,
  lng: 44.42559364153633,
});
cityCoordinates.set(IraqiProvinces.Karbala, {
  lat: 32.60209987906112,
  lng: 44.01902371873977,
});
cityCoordinates.set(IraqiProvinces.Najaf, {
  lat: 32.01105040103437,
  lng: 44.32678869130894,
});
cityCoordinates.set(IraqiProvinces.AlQadisiyyah, {
  lat: 31.69818507875607,
  lng: 44.47830832279293,
});
cityCoordinates.set(IraqiProvinces.Anbar, {
  lat: 33.43543990118258,
  lng: 43.26915051888768,
});
cityCoordinates.set(IraqiProvinces.Kirkuk, {
  lat: 35.46654788784608,
  lng: 44.379348033041985,
});
cityCoordinates.set(IraqiProvinces.Halabja, {
  lat: 35.17765196798556,
  lng: 45.9859060935254,
});

export const texts = {
  approved: {
    emailTitle: {
      english: "Welcome to Kulshi!",
      arabic: "مرحبا بك في تطبيق كلشي",
    },
    sms: {
      english:
        "Congratulations! Your application to join Kulshi as a service provider has been accepted. We're excited to welcome you to our community. Please proceed to set up your shop and start showcasing your services. For any assistance, reach us at info@kulshiapp.com. Best wishes from the Kulshi Team.",
      arabic:
        "تهانينا! تم قبول طلبك للانضمام إلى كلشي كمقدم خدمة. نحن متحمسون لاستقبالك في مجتمعنا. يرجى الانتقال لإعدادات متجرك وبدء عرض خدماتك. لأي مساعدة، تواصل معنا على info@kulshiapp.com. أطيب التمنيات من فريق كلشي.",
    },
  },
  rejected: {
    emailTitle: {
      english: "Kulshi Application Status - Important Information",
      arabic: "حالة طلب الانضمام إلى كلشي - معلومات هامة",
    },
    sms: {
      english:
        "Thank you for your interest in Kulshi. Regrettably, your application to become a service provider has been rejected. Feel free to reapply in the future. For questions, contact us at info@kulshiapp.com. Best regards, Kulshi Team.",
      arabic:
        "شكرًا لاهتمامك بـ كلشي. للأسف، لم يتم قبول طلبك كمقدم خدمة في الوقت الحالي. نشجعك على إعادة التقديم في المستقبل. للأسئلة، تواصل معنا على info@kulshiapp.com. مع أطيب التحيات، فريق كلشي.",
    },
  },
};
