import { createBrowserRouter, Navigate } from 'react-router'
import Home from '../pages/Home'
import Dashboard from '../pages/Dashboard'
import PersonalDetails from '../pages/PersonalDetails'
import Experience from '../pages/Experience'
import Projects from '../pages/Projects'
import Academics from '../pages/Academics'
import FinalPreview from '../pages/FinalPreview'
import DashboardLayout from '../layout/DashboardLayout'
import PrivateRoute from './PrivateRoute'
import Authentication from '../pages/Authentication'
import PublicCVView from '../pages/PublicCVView'
import Error404 from '../pages/Error404'
import { RouteErrorFallback } from '../components/AppErrorBoundary'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/dashboard',
    element: <DashboardLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: (
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        ),
      },
      {
        path: 'personal-details',
        Component: PersonalDetails,
      },
      {
        path: 'experience',
        Component: Experience,
      },
      {
        path: 'projects',
        Component: Projects,
      },
      {
        path: 'academics',
        Component: Academics,
      },
    ],
  },
  {
    path: 'preview',
    element: <FinalPreview />,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: 'share/:id',
    Component: PublicCVView,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: 'authentication',
    Component: Authentication,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: 'auth',
    element: <Navigate to='/authentication' replace />,
  },
  {
    path: '*',
    element: <Error404 />,
  },
])
