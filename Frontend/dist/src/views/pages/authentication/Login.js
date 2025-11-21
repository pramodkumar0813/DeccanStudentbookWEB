import { useState, useEffect, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSkin } from '@hooks/useSkin'
import { useSelector, useDispatch } from 'react-redux'
import { useForm, Controller } from 'react-hook-form'
import useJwt from '@src/auth/jwt/useJwt'
import toast from 'react-hot-toast'
import { Facebook, Twitter, Mail, GitHub, HelpCircle, Coffee, X } from 'react-feather'
import { AbilityContext } from '@src/utility/context/Can'
import Avatar from '@components/avatar'
import InputPasswordToggle from '@components/input-password-toggle'
import { getHomeRouteForLoggedInUser } from '@utils'
import { fetchClasses } from '../../../redux/classSlice'
import themeConfig from '@configs/themeConfig'

import {
  Container,
  Row,
  Col,
  Form,
  Input,
  Label,
  Alert,
  Button,
  CardText,
  CardTitle,
  FormFeedback,
  UncontrolledTooltip
} from 'reactstrap'

import illustrationsLight from '@src/assets/images/pages/login-v2.svg'
import illustrationsDark from '@src/assets/images/pages/login-v2-dark.svg'

import '@styles/react/pages/page-authentication.scss'
import SwiperBook from './SwiperBook'
import Classcard from './ClassCard'
import WhyChooseUs from './WhyChooseUs'
import Register from './Register'
import LoginBasic from './LoginBasic'
import Footer from '../../../@core/layouts/components/footer'
import PaymentModal from "./PaymentModal";
import ForgotPassword from './ForgotPassword'

const ToastContent = ({ t, name, role }) => {
  return (
    <div className='d-flex'>
      <div className='me-1'>
        <Avatar size='sm' color='success' icon={<Coffee size={12} />} />
      </div>
      <div className='d-flex flex-column'>
        <div className='d-flex justify-content-between'>
          <h6>{name}</h6>
          <X size={12} className='cursor-pointer' onClick={() => toast.dismiss(t.id)} />
        </div>
        <span>You have successfully logged in as an {role} user to Student Book. Now you can start to explore. Enjoy!</span>
      </div>
    </div>
  )
}

const defaultValues = {
  password: 'admin',
  loginEmail: 'admin@demo.com'
}

const Login = () => {
  const { skin } = useSkin()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const ability = useContext(AbilityContext)
  const {
    control,
    setError,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues })
  const { data: classData } = useSelector((state) => state.classes);
  const source = skin === 'dark' ? illustrationsDark : illustrationsLight

  const [modalOpen, setModalOpen] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const toggleModal = () => setModalOpen(!modalOpen)
  const toggleLoginModal = () => setLoginModalOpen(!loginModalOpen)


  const [registerOpen, setRegisterOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  useEffect(() => {
    dispatch(fetchClasses());
  }, [dispatch]);

  useEffect(() => {
    const storedAuth = localStorage.getItem("authData")
    const authData = storedAuth ? JSON.parse(storedAuth) : null

    if (authData?.user?.class_id && classData.length > 0) {
      const matchedClass = classData.find(
        (c) => String(c.id) === String(authData.user.class_id)
      )
      if (matchedClass) {
        setSelectedClass(matchedClass)
      }
    }
  }, [classData])

  return (
    <div>
    <div className="hero-wrapper" style={{ height: '75px' }}>
  <div className="d-flex align-items-center justify-content-between px-3 py-2">
    <Link
      className="d-flex align-items-center text-decoration-none"
      to="/"
      onClick={e => e.preventDefault()}
    >
      <img src={themeConfig.app.appLogoImage} alt="logo" height={40} width={40} />
      {/* <h4 className="text-primary fw-bold mb-0 ms-2">Student Book</h4> */}
      <h2
  className='mb-0'
  style={{
    paddingLeft: "1rem",
    marginBottom: 0,
    fontWeight: 600,
    letterSpacing: "0.01rem",
    fontSize: "1.45rem",
    // background: "linear-gradient(45deg, #FF77FF, #00c6ff)",
    background: "linear-gradient(90deg, #ee0979 25%, #00c6ff)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    animation: "fadein 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) forwards",
  }}
>
  {themeConfig.app.appName}
</h2>

    </Link>

          <div>

<Button
  outline
  color="primary"
  className="me-2"
  onClick={() => {
     console.log("🔹 Sign Up button clicked")

    const storedAuth = localStorage.getItem("authData")
    const authData = storedAuth ? JSON.parse(storedAuth) : null
    const token = authData?.accessToken

    const storedClasses = classData.length ? classData : JSON.parse(localStorage.getItem("classData")) || []
    let preselectedClass = null

    if (authData?.user?.class_id && storedClasses.length > 0) {
      preselectedClass = storedClasses.find(
        (c) => String(c.id) === String(authData.user.class_id)
      )

      if (preselectedClass) {
        setSelectedClass(preselectedClass)
      }
    }

    if (token) {
      console.log("🔹 User logged in, opening PaymentModal")
      setPaymentOpen(true)
    } else {
      console.log("🔹 User not logged in, opening Register modal")
      setRegisterOpen(true)
    }
  
  }}
>
  Sign Up
</Button>


            <Button color="primary" className="me-2" onClick={() => setLoginModalOpen(true)}>Log In</Button>
          </div>
        </div>
        <Register
          isOpen={registerOpen}
          toggle={() => setRegisterOpen(!registerOpen)}
          openPayment={() => {
            setRegisterOpen(false);
            setPaymentOpen(true);
          }}
           openLogin={() => {
    setRegisterOpen(false);   
    setLoginModalOpen(true);  
  }}
          selectedClass={selectedClass}
           setSelectedClass={setSelectedClass}
          preselectClass={true}
        />

        <PaymentModal
          isOpen={paymentOpen}
          toggle={() => setPaymentOpen(!paymentOpen)}
          classInfo={selectedClass}
        />
        <LoginBasic
          isOpen={loginModalOpen}
          toggle={toggleLoginModal}
          openRegister={() => {
            setLoginModalOpen(false)
            setModalOpen(true)
          }}
          openForgotPassword={() => {
    setLoginModalOpen(false);
    setForgotOpen(true);
  }}
        />
        <ForgotPassword
  isOpen={forgotOpen}
  toggle={() => setForgotOpen(!forgotOpen)}
/>

      </div>
      <Container fluid className="d-flex flex-column flex-lg-row align-items-center justify-content-between px-5 pb-5 pt-2 hero-content">
        <div className="text-start pt-5" style={{ maxWidth: '900px' }}>
          <h1
            className="fw-bold display-4 mb-3"
            style={{
              background: "linear-gradient(90deg, #7db2ddff, #e52e71)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}
          >
            Your Course To Success
          </h1>
          <p className="lead">
            <strong>
              Learning made fun, interactive, and effective — specially designed for students from Classes 6 to 10.
            </strong>
          </p>

          <p className="lead">
            <strong>
              Explore subjects, quizzes, and live doubt-solving with top educators.
            </strong>
          </p>

          <p className="lead">
            <strong>
              Track your progress with personalized dashboards, earn badges for achievements, and access offline videos anytime, anywhere.
            </strong>
          </p>

          <p className="lead">
            <strong>
              Join a community of curious learners, participate in competitions, and strengthen your concepts with hands-on practice.
            </strong>
          </p>


          <div className="mt-4">
            <Button size="lg" color="primary" className="me-3 shadow">
              🚀 Get Started
            </Button>
            <Button size="lg" outline color="dark">
              ▶ Watch Demo
            </Button>
          </div>
          <p className="mt-4 lead">🌟 Trusted by <b>10,000+ Students</b> Across India</p>
        </div>

        <div className="pt-4 pt-lg-0">
          <img className='img-fluid' src={source} alt='Login Cover' />
        </div>
      </Container>
      <div>
        <SwiperBook />
        <Classcard />
        <WhyChooseUs />
        <Footer />
      </div>


    </div>
  )
}

export default Login
