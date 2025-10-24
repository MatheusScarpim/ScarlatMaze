const colors = {
  red: '#E30613',
  orange: '#F36C21',
  yellow: '#FDD400',
  neutral: '#F5F5F5',
  text: '#333333'
};

module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: colors.red,
          orange: colors.orange,
          yellow: colors.yellow,
          neutral: colors.neutral,
          text: colors.text
        }
      },
      fontFamily: {
        sans: ['Poppins', 'Nunito', 'Inter', 'sans-serif']
      },
      borderRadius: {
        xl: '12px'
      },
      boxShadow: {
        soft: '0 2px 6px rgba(0, 0, 0, 0.1)'
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(90deg, #E30613 0%, #F36C21 50%, #FDD400 100%)'
      }
    }
  },
  plugins: [require('@tailwindcss/forms'), require('tailwindcss-animate')]
};
