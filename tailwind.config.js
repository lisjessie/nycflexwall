/** Brand tokens. Change colors here and the whole site follows. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#f5f5f7',   // page background (soft, not pure white)
        sheet: '#ebebef',  // alternating sections, plan box
        ink: '#1d1d1f',    // headings and body text
        muted: '#626267',  // secondary text, passes 4.5:1 on page and sheet
        rule: '#d2d2d7',   // borders
        brand: { DEFAULT: '#0066cc', hover: '#0071e3', light: '#9ccaff', tint: '#dbeafe' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Helvetica Neue"', 'Helvetica', 'Arial', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      maxWidth: { wrap: '1100px' },
    },
  },
  plugins: [],
};
