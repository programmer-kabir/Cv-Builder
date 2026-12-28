import React from 'react'
import NotFoundLottie from '../assets/lottie/404.lottie'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import CustomButton from '../components/ui/CustomButton'
import { Link } from 'react-router'
import Container from '../components/ui/Container'

const Error404 = () => {
  return (
    <Container>
      <div className='flex w-full justify-center items-center min-h-screen py-10'>
        <div className='w-full max-w-md flex justify-center items-center flex-col text-center space-y-5 px-4'>
          <div className='w-52 h-52 rounded-full bg-slate-200/95 border-4 border-slate-700/60 shadow-2xl flex items-center justify-center p-4'>
            <DotLottieReact
              width={170}
              height={170}
              src={NotFoundLottie}
              loop
              autoplay
            />
          </div>
          <div className='space-y-1.5'>
            <h1 className='text-2xl sm:text-3xl font-extrabold text-white tracking-tight'>
              Page Not Found
            </h1>
            <p className='text-sm text-slate-400'>
              The page you are looking for does not exist or has been moved.
            </p>
          </div>
          <Link to='/'>
            <CustomButton label='Back To Homepage' />
          </Link>
        </div>
      </div>
    </Container>
  )
}

export default Error404
