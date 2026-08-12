export const dictionaries = {
  es: {
    nav: {
      collection: "Colección",
      about: "Acerca de"
    },
    hero: {
      title: "Arte digital para tu pantalla.",
      subtitle: "Fondos exclusivos en alta resolución, inspirados en la estética Old Money y el minimalismo moderno."
    },
    gallery: {
      empty: "Aún no hay productos o falta configurar el Token de Gumroad.",
      buyAction: "Adquirir"
    },
    footer: {
      brandDesc: "Estética premium para tus dispositivos.",
      terms: "Términos y Condiciones",
      privacy: "Política de Privacidad",
      contact: "Contacto"
    },
    terms: {
      title: "Términos y Condiciones",
      content: "Al adquirir nuestros fondos de pantalla digitales, aceptas que estos son estrictamente para uso personal. Queda prohibida su reventa, distribución o uso comercial. Dado que se trata de archivos digitales que se entregan de forma inmediata, todas las ventas son finales y no se aceptan devoluciones. WallShop Studio mantiene los derechos de autor de todas las obras."
    },
    privacy: {
      title: "Política de Privacidad",
      content: "En WallShop Studio respetamos tu privacidad. No almacenamos información de pago en nuestros servidores; todas las transacciones son procesadas de forma segura a través de Gumroad. Únicamente recopilamos tu correo electrónico al momento de la compra con el fin de enviarte los archivos digitales y el recibo correspondiente. No compartimos ni vendemos tus datos a terceros."
    },
    contact: {
      title: "Contacto",
      content: "Si tienes algún problema con tu descarga, dudas sobre nuestros productos o simplemente quieres saludar, estamos aquí para ayudarte. Te responderemos en un plazo máximo de 24-48 horas laborables.",
      emailLabel: "Envíanos un correo a:",
      email: "soporte@wallshop.com"
    }
  },
  en: {
    nav: {
      collection: "Collection",
      about: "About"
    },
    hero: {
      title: "Digital art for your screen.",
      subtitle: "Exclusive high-resolution wallpapers, inspired by Old Money aesthetics and modern minimalism."
    },
    gallery: {
      empty: "No products yet or Gumroad Token is missing.",
      buyAction: "Get it now"
    },
    footer: {
      brandDesc: "Premium aesthetics for your devices.",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      contact: "Contact"
    },
    terms: {
      title: "Terms and Conditions",
      content: "By purchasing our digital wallpapers, you agree that they are strictly for personal use. Resale, distribution, or commercial use is strictly prohibited. Since these are digital files delivered instantly, all sales are final and non-refundable. WallShop Studio retains the copyright to all artworks."
    },
    privacy: {
      title: "Privacy Policy",
      content: "At WallShop Studio, we respect your privacy. We do not store payment information on our servers; all transactions are processed securely through Gumroad. We only collect your email address at the time of purchase in order to send you the digital files and the corresponding receipt. We do not share or sell your data to third parties."
    },
    contact: {
      title: "Contact",
      content: "If you have any issues with your download, questions about our products, or just want to say hi, we are here to help. We will respond within 24-48 business hours.",
      emailLabel: "Email us at:",
      email: "support@wallshop.com"
    }
  }
};

export const getDictionary = (locale) => {
  return dictionaries[locale] || dictionaries.en;
};
