import { lazy } from 'react'
import CourseDetails from '../../views/CourseDetails'


const DashboardAnalytics = lazy(() => import('../../views/dashboard/analytics'))
const DashboardEcommerce = lazy(() => import('../../views/dashboard/ecommerce'))
const MainPage = lazy(() => import('../../views/Mainpage'))
const Academy = lazy(()=>import('../../views/Academy'))
const Blogs = lazy(() => import('../../views/Blogs'))


const DashboardRoutes = [
  {
    path: '/dashboard/analytics',
    element: <DashboardAnalytics />,
       meta: {
      // layout: 'vertical',   // or 'horizontal' if needed
      // publicRoute: true      // or false if login is required
    }
  },
  {
    path: '/dashboard/ecommerce',
    element: <DashboardEcommerce />
  },
  {
    path: '/mainpage',
    element: <MainPage />
  },

{path:"/academy", element:<Academy />},
 { path: '/academy/:id', element: <Academy /> },

  {
    path: '/blogs',
    element: <Blogs />
  },
  {
    path: '/coursedetails/:id',
    element: <CourseDetails/>
  }
]

export default DashboardRoutes
