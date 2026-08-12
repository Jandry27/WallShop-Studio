import { auth, db, storage } from './firebase-config.js';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytesResumable, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('login-section');
    const adminSection = document.getElementById('admin-section');
    const btnLogout = document.getElementById('btn-logout');
    
    // Auth State Listener
    onAuthStateChanged(auth, (user) => {
        if (user) {
            // Logueado
            loginSection.style.display = 'none';
            adminSection.style.display = 'block';
            btnLogout.style.display = 'block';
        } else {
            // No logueado
            loginSection.style.display = 'block';
            adminSection.style.display = 'none';
            btnLogout.style.display = 'none';
        }
    });

    // Login Form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('login-error');
        
        try {
            await signInWithEmailAndPassword(auth, email, password);
            errorMsg.style.display = 'none';
        } catch (error) {
            errorMsg.textContent = "Error: Correo o contraseña incorrectos.";
            errorMsg.style.display = 'block';
            console.error(error);
        }
    });

    // Logout Button
    btnLogout.addEventListener('click', (e) => {
        e.preventDefault();
        signOut(auth);
    });

    // Upload Form
    document.getElementById('upload-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('p-title').value;
        const slug = document.getElementById('p-slug').value.trim();
        const category = document.getElementById('p-category').value;
        const price = parseFloat(document.getElementById('p-price').value);
        const stripeLink = document.getElementById('p-stripe').value;
        const description = document.getElementById('p-desc').value;
        
        const thumbFile = document.getElementById('p-image-thumb').files[0];
        const fullFile = document.getElementById('p-file-full').files[0];
        
        if (!thumbFile || !fullFile) {
            alert("Debes subir ambas imágenes.");
            return;
        }
        
        if (!slug.match(/^[a-zA-Z0-9-]+$/)) {
            alert("El ID del Producto (slug) solo puede contener letras, números y guiones.");
            return;
        }

        const loader = document.getElementById('upload-loader');
        const progressSpan = document.getElementById('upload-progress');
        const successMsg = document.getElementById('upload-success');
        const errorMsg = document.getElementById('upload-error');
        const submitBtn = document.querySelector('#upload-form button[type="submit"]');
        
        loader.style.display = 'block';
        successMsg.style.display = 'none';
        errorMsg.style.display = 'none';
        submitBtn.disabled = true;

        try {
            const uploadFileToStorage = (file, folderPath) => {
                return new Promise((resolve, reject) => {
                    const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
                    const storageRef = ref(storage, `${folderPath}/${fileName}`);
                    const uploadTask = uploadBytesResumable(storageRef, file);

                    uploadTask.on('state_changed', 
                        (snapshot) => {
                            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                            progressSpan.textContent = Math.round(progress);
                        }, 
                        (error) => { reject(error); }, 
                        async () => {
                            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                            resolve(downloadURL);
                        }
                    );
                });
            };

            const thumbUrl = await uploadFileToStorage(thumbFile, 'thumbnails');
            const fullUrl = await uploadFileToStorage(fullFile, 'wallpapers');

            // Guardar en Firestore usando el slug como ID del documento
            await setDoc(doc(db, "products", slug), {
                title: title,
                category: category,
                price: price,
                stripeLink: stripeLink,
                description: description,
                imageThumb: thumbUrl,
                fileUrl: fullUrl,
                createdAt: serverTimestamp(),
                isActive: true
            });

            // Éxito
            loader.style.display = 'none';
            successMsg.style.display = 'block';
            document.getElementById('upload-form').reset();
            
            // Ocultar mensaje de éxito después de 5 seg
            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 5000);

        } catch (error) {
            console.error("Error al subir:", error);
            loader.style.display = 'none';
            errorMsg.textContent = "Error al subir: " + error.message;
            errorMsg.style.display = 'block';
        } finally {
            submitBtn.disabled = false;
        }
    });
});
