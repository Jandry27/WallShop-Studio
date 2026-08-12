import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', async () => {
    const galleryGrid = document.getElementById('gallery-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    let catalog = []; // Ahora lo guardamos en memoria después de leer de Firebase

    // Función para renderizar la galería
    function renderGallery(items) {
        galleryGrid.innerHTML = '';
        
        if (items.length === 0) {
            galleryGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No hay fondos disponibles en esta categoría.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'gallery-item';
            
            // Al hacer clic, redirigir a la página de producto
            card.onclick = () => {
                window.location.href = `product.html?id=${item.id}`;
            };

            card.innerHTML = `
                <img src="${item.imageThumb}" alt="${item.title}" class="gallery-img" loading="lazy">
                <div class="gallery-overlay">
                    <span class="gallery-category">${item.category}</span>
                    <h3 class="gallery-title">${item.title}</h3>
                    <div class="gallery-price">$${item.price.toFixed(2)} USD</div>
                </div>
            `;
            
            galleryGrid.appendChild(card);
        });
    }

    // Cargar datos de Firebase
    try {
        galleryGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Cargando catálogo...</p>';
        const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach((doc) => {
            if (doc.data().isActive !== false) {
                catalog.push({ id: doc.id, ...doc.data() });
            }
        });
        
        renderGallery(catalog);
    } catch (error) {
        console.error("Error cargando el catálogo:", error);
        galleryGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: red;">Error al cargar los productos. Verifica tu conexión a Firebase.</p>';
    }

    // Lógica de filtrado
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Actualizar clase active
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Filtrar catálogo
            const filterValue = btn.getAttribute('data-filter');
            if (filterValue === 'all') {
                renderGallery(catalog);
            } else {
                const filteredCatalog = catalog.filter(item => item.category === filterValue);
                renderGallery(filteredCatalog);
            }
        });
    });
});
