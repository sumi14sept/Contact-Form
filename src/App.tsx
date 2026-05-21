import { ContactForm } from './components/ContactForm'

function App() {
  return (
    <ContactForm
      accessKey={import.meta.env.VITE_WEB3FORMS_KEY}
      hcaptchaSiteKey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
    />
  )
}

export default App
