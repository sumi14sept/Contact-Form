import { ContactForm } from './components/ContactForm'

function App() {
  return (
    <div>
      <ContactForm
        accessKey={import.meta.env.VITE_WEB3FORMS_KEY}
        recaptchaSiteKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
      />
    </div>
  )
}

export default App
