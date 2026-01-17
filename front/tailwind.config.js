/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            keyframes: {
                // NOUVELLE ANIMATION : Plus de mouvement !
                cinematicDrift: {
                    '0%': {
                        transform: 'scale(1.1) translate(0%, 0%)', // Commence déjà un peu zoomé
                        filter: 'brightness(1)'
                    },
                    '100%': {
                        // Zoom plus fort (1.3) ET déplacement latéral (translate)
                        transform: 'scale(1.3) translate(-3%, 1%)',
                        filter: 'brightness(1.1)' // Légère augmentation de la luminosité pour l'effet "flash"
                    },
                },
                // On garde les autres pour les modaux/pages
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                popIn: {
                    '0%': { opacity: '0', transform: 'scale(0.95)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
            },
            animation: {
                // On applique la nouvelle animation : plus rapide (15s) et en boucle (alternate)
                'cinematicDrift': 'cinematicDrift 15s ease-in-out infinite alternate-reverse',
                'fadeIn': 'fadeIn 0.5s ease-out forwards',
                'popIn': 'popIn 0.3s cubic-bezier(0.26, 0.53, 0.74, 1.48) forwards',
            }
        },
    },
    plugins: [],
}