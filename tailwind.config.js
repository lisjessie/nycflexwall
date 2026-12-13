/** Brand tokens. Change colors here and the whole site follows. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#f9fafb',   // 60%: crisp off-white background
        sheet: '#eef2f7',  // alternating sections, plan box
        ink: '#0f2942',    // 30%: deep navy text and dark bands
        muted: '#526178',  // secondary text, 6:1 on page, 5.6:1 on sheet
        rule: '#d6dde6',   // borders
        brand: { DEFAULT: '#1d63dc', hover: '#1853bd', light: '#a9c4f5', tint: '#dde8fb' }, // accent / calls to action
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Helvetica Neue"', 'Helvetica', 'Arial', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      maxWidth: { wrap: '1100px' },
    },
  },
  plugins: [],
};
