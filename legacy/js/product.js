import { db } from './firebase-config.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', async () => {
    // Obtener el ID del producto de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        // Si no hay ID, redirigir al inicio o mostrar 404
        window.location.href = 'index.html';
        return;
    }

    try {
        // Mostrar estado de carga temporal
        document.getElementById('product-name').textContent = "Cargando...";

        // Buscar el producto en Firestore
        const docRef = doc(db, "products", productId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            // Si el producto no existe, redirigir a 404
            window.location.href = '404.html';
            return;
        }

        const product = docSnap.data();

        // Llenar los datos en el HTML
        // Usamos fileUrl en caso de no tener imageFull, pero preferible usar imageThumb o fileUrl según lo pesado
        document.getElementById('product-img').src = product.imageThumb; 
        document.getElementById('product-img').alt = product.title;
        document.getElementById('product-name').textContent = product.title;
        document.getElementById('product-category-breadcrumb').textContent = product.category;
        document.getElementById('product-desc').textContent = product.description;
        
        // Configurar enlace de Pago (Gumroad / Stripe)
        const btnStripe = document.getElementById('btn-stripe');
        if (product.stripeLink && product.stripeLink !== "#") {
            btnStripe.href = product.stripeLink; 
        } else {
            btnStripe.style.display = 'none';
        }
    } catch (error) {
        console.error("Error obteniendo producto:", error);
        alert("Ocurrió un error al cargar el producto.");
    }
});
