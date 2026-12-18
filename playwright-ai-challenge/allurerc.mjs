import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Reserva de habitaciones - Restful-Booker Platform',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        singleFile: true,
        reportLanguage: 'es',
      },
    },
  },
});
