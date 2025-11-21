// ** Router imports
import { lazy } from 'react'

// ** Router imports
import { useRoutes, Navigate } from 'react-router-dom'

// ** Layouts
import BlankLayout from '@layouts/BlankLayout'

// ** Hooks Imports
import { useLayout } from '@hooks/useLayout'

// ** Utils
import { getUserData, getHomeRouteForLoggedInUser } from '../utility/Utils'

// ** GetRoutes
import { getRoutes } from './routes'
// import PublicRoute from '../@core/components/routes/PublicRoute'

// ** Components
const Error = lazy(() => import('../views/pages/misc/Error'))
// const Login = lazy(() => import('../views/pages/authentication/Login'))
// const NotAuthorized = lazy(() => import('../views/pages/misc/NotAuthorized'))

const Router = () => {
  // ** Hooks
  const { layout } = useLayout()

  const allRoutes = getRoutes(layout)

   
    
  const getHomeRoute = () => {
   const user = getUserData()
   console.log(user);
    if (user) {
      return getHomeRouteForLoggedInUser(user.user_type)
    } else {
      return '/login'
    }
  }

  const routes = useRoutes([
    {
      path: '/',
      index: true,
      element: <Navigate replace to={getHomeRoute()} />
    },
  
//     {
//   path: '/login',
//   element: <BlankLayout />,
//   children: [
//     {
//       path: '/login',
//       element: (
//         <PublicRoute route={{ meta: { restricted: true } }}>
//           <Login />
//         </PublicRoute>
//       )
//     }
//   ]
// },
//  {
//     path: '/login',
//     element: <BlankLayout />,
//     children: [
//       {
//         path: '/login',
//         element: (() => {
//           let user = getUserData()
//           if (user) {
//             return <Navigate to={getHomeRouteForLoggedInUser(user.user_type)} replace />
//           } else {
//             return <Login />
//           }
//         })()
//       }
//     ]
//   },

    {
      path: '*',
      element: <BlankLayout />,
      children: [{ path: '*', element: <Error /> }]
    },
    ...allRoutes
  ])

  return routes
}

export default Router
