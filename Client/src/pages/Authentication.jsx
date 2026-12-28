import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { Form, Input, Button, Alert, Modal, message } from 'antd'
import {
  MailOutlined,
  LockOutlined,
  UserOutlined,
  FileTextOutlined,
  ArrowRightOutlined,
  LoginOutlined,
  UserAddOutlined,
  CheckCircleFilled,
  SafetyCertificateFilled,
  CloudSyncOutlined,
  KeyOutlined,
} from '@ant-design/icons'
import Container from '../components/ui/Container'
import { useAuthStore } from '../store/useAuthStore'
import {
  confirmPasswordReset,
  loginUser,
  registerUser,
  requestPasswordReset,
} from '../utils/authApi'

const Authentication = () => {
  const navigate = useNavigate()
  const token = useAuthStore(state => state.token)
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [resetStep, setResetStep] = useState(1) // 1 = email, 2 = code + new password
  const [resetEmail, setResetEmail] = useState('')
  const [devCodeHint, setDevCodeHint] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState('')
  const [form] = Form.useForm()
  const [resetForm] = Form.useForm()
  const [messageApi, contextHolder] = message.useMessage()

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true })
    }
  }, [token, navigate])

  const switchMode = nextMode => {
    setMode(nextMode)
    setErrorMsg('')
    form.resetFields()
  }

  const handleSubmit = async values => {
    setLoading(true)
    setErrorMsg('')
    try {
      if (mode === 'register') {
        await registerUser({
          name: values.name,
          email: values.email,
          password: values.password,
        })
        messageApi.success('Account created successfully!')
      } else {
        await loginUser({
          email: values.email,
          password: values.password,
        })
        messageApi.success('Signed in successfully!')
      }
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const openForgotModal = () => {
    setResetStep(1)
    setResetEmail(form.getFieldValue('email') || '')
    setDevCodeHint('')
    setResetError('')
    resetForm.resetFields()
    if (form.getFieldValue('email')) {
      resetForm.setFieldValue('email', form.getFieldValue('email'))
    }
    setResetModalOpen(true)
  }

  const handleRequestResetCode = async values => {
    setResetLoading(true)
    setResetError('')
    try {
      const res = await requestPasswordReset(values.email)
      setResetEmail(values.email)
      if (res.devResetCode) {
        setDevCodeHint(res.devResetCode)
      }
      setResetStep(2)
    } catch (err) {
      setResetError(err.message || 'Could not send reset code.')
    } finally {
      setResetLoading(false)
    }
  }

  const handleConfirmReset = async values => {
    setResetLoading(true)
    setResetError('')
    try {
      await confirmPasswordReset({
        email: resetEmail,
        code: values.code,
        newPassword: values.newPassword,
      })
      messageApi.success('Password reset! Signed in to your account.')
      setResetModalOpen(false)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setResetError(err.message || 'Failed to reset password.')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <Container>
      {contextHolder}
      {/* Minimal Header */}
      <div className='py-6 flex items-center justify-between'>
        <Link to='/' className='flex items-center gap-2.5 group'>
          <div className='w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform'>
            <FileTextOutlined className='text-sm' />
          </div>
          <span className='font-bold text-lg tracking-tight text-white'>
            CV<span className='text-blue-500'>Builder</span>
          </span>
        </Link>

        <Link
          to='/'
          className='text-xs font-semibold text-slate-400 hover:text-white transition-colors'
        >
          Back to Home
        </Link>
      </div>

      <div className='min-h-[calc(100vh-120px)] font-poppins flex flex-col lg:flex-row justify-center items-stretch gap-8 py-6 max-w-5xl mx-auto'>
        {/* Left: Email & Password Card */}
        <div className='w-full lg:w-1/2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between space-y-5 order-2 lg:order-1'>
          <div className='space-y-5'>
            <div className='space-y-1.5'>
              <h1 className='text-2xl font-extrabold text-white tracking-tight'>
                {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
              </h1>
              <p className='text-xs sm:text-sm text-slate-400'>
                {mode === 'login'
                  ? 'Sign in with your email and password to access your saved CVs.'
                  : 'Register with your email to build, save, and share ATS-ready resumes.'}
              </p>
            </div>

            {/* Mode Toggle Tabs */}
            <div className='grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800'>
              <button
                type='button'
                onClick={() => switchMode('login')}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  mode === 'login'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LoginOutlined />
                <span>Sign In</span>
              </button>
              <button
                type='button'
                onClick={() => switchMode('register')}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  mode === 'register'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserAddOutlined />
                <span>Register</span>
              </button>
            </div>

            {errorMsg && (
              <Alert
                type='error'
                message={errorMsg}
                showIcon
                closable
                onClose={() => setErrorMsg('')}
                className='mb-4'
              />
            )}

            <Form
              form={form}
              layout='vertical'
              onFinish={handleSubmit}
              requiredMark={false}
              className='space-y-1'
            >
              {mode === 'register' && (
                <Form.Item
                  name='name'
                  label={<span className='text-xs font-semibold text-slate-300'>Full Name</span>}
                  rules={[
                    { required: true, message: 'Please enter your name' },
                    { min: 2, message: 'Name must be at least 2 characters' },
                    { max: 80, message: 'Name must be at most 80 characters' },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined className='text-slate-400 mr-1' />}
                    placeholder='e.g. Kabir Hossen'
                    size='large'
                    autoComplete='name'
                    className='rounded-xl'
                  />
                </Form.Item>
              )}

              <Form.Item
                name='email'
                label={<span className='text-xs font-semibold text-slate-300'>Email Address</span>}
                rules={[
                  { required: true, message: 'Please enter your email' },
                  { type: 'email', message: 'Please enter a valid email address' },
                ]}
              >
                <Input
                  prefix={<MailOutlined className='text-slate-400 mr-1' />}
                  placeholder='you@example.com'
                  size='large'
                  autoComplete='email'
                  className='rounded-xl'
                />
              </Form.Item>

              <Form.Item
                name='password'
                label={<span className='text-xs font-semibold text-slate-300'>Password</span>}
                rules={[
                  { required: true, message: 'Please enter your password' },
                  { min: 6, message: 'Password must be at least 6 characters' },
                ]}
                className='mb-2'
              >
                <Input.Password
                  prefix={<LockOutlined className='text-slate-400 mr-1' />}
                  placeholder='At least 6 characters'
                  size='large'
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className='rounded-xl'
                />
              </Form.Item>

              {mode === 'login' && (
                <div className='flex justify-end pb-2'>
                  <button
                    type='button'
                    onClick={openForgotModal}
                    className='text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer'
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {mode === 'register' && (
                <Form.Item
                  name='confirmPassword'
                  label={<span className='text-xs font-semibold text-slate-300'>Confirm Password</span>}
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Please confirm your password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve()
                        }
                        return Promise.reject(new Error('Passwords do not match'))
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className='text-slate-400 mr-1' />}
                    placeholder='Re-enter your password'
                    size='large'
                    autoComplete='new-password'
                    className='rounded-xl'
                  />
                </Form.Item>
              )}

              <Form.Item className='pt-2 mb-0'>
                <Button
                  type='primary'
                  htmlType='submit'
                  size='large'
                  loading={loading}
                  block
                  icon={<ArrowRightOutlined />}
                  iconPosition='end'
                  className='h-11 rounded-xl font-bold text-sm shadow-lg shadow-blue-600/20'
                >
                  {mode === 'login' ? 'Sign In to Dashboard' : 'Create Account'}
                </Button>
              </Form.Item>
            </Form>
          </div>

          <p className='text-center text-xs text-slate-400 pt-2'>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type='button'
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className='text-blue-400 hover:text-blue-300 font-semibold cursor-pointer'
            >
              {mode === 'login' ? 'Register here' : 'Sign in here'}
            </button>
          </p>
        </div>

        {/* Right: Studio Highlights Showcase Card */}
        <div className='hidden lg:flex lg:w-1/2 flex-col justify-center order-1 lg:order-2'>
          <div className='w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/60 border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col justify-between space-y-6'>
            <div className='space-y-4'>
              <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-950/80 text-blue-400 border border-blue-800/70'>
                <SafetyCertificateFilled />
                <span>ATS-Ready A4 Resume Studio</span>
              </div>

              <div className='space-y-2'>
                <h2 className='text-2xl font-extrabold text-white leading-snug'>
                  Craft Standout Resumes Without Friction
                </h2>
                <p className='text-xs text-slate-400 leading-relaxed'>
                  8 handcrafted A4 templates, Job Description keyword matching, selectable vector PDFs, and cloud autosave synced to MongoDB Atlas.
                </p>
              </div>
            </div>

            <div className='space-y-3'>
              <div className='flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80'>
                <CheckCircleFilled className='text-emerald-400 text-base shrink-0' />
                <div>
                  <p className='text-xs font-bold text-slate-200'>8 Premium A4 Templates</p>
                  <p className='text-[11px] text-slate-400'>Tech, Corporate, Executive & Minimalist</p>
                </div>
              </div>
              <div className='flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80'>
                <CloudSyncOutlined className='text-blue-400 text-base shrink-0' />
                <div>
                  <p className='text-xs font-bold text-slate-200'>Auto-Save, QR Code & Public Links</p>
                  <p className='text-[11px] text-slate-400'>Manage multiple tailored resumes securely</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Recovery Modal */}
      <Modal
        title={
          <div className='flex items-center gap-2 text-white'>
            <KeyOutlined className='text-blue-400' />
            <span>Reset Your Password</span>
          </div>
        }
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        footer={null}
        centered
      >
        <div className='space-y-4 pt-2'>
          {resetError && (
            <Alert type='error' message={resetError} showIcon className='mb-3' />
          )}

          {resetStep === 1 ? (
            <Form form={resetForm} layout='vertical' onFinish={handleRequestResetCode}>
              <Form.Item
                name='email'
                label='Account Email'
                rules={[
                  { required: true, message: 'Enter your account email' },
                  { type: 'email', message: 'Enter a valid email address' },
                ]}
              >
                <Input prefix={<MailOutlined />} placeholder='you@example.com' />
              </Form.Item>
              <Button type='primary' htmlType='submit' loading={resetLoading} block>
                Generate Reset Code
              </Button>
            </Form>
          ) : (
            <Form layout='vertical' onFinish={handleConfirmReset}>
              {devCodeHint && (
                <Alert
                  type='info'
                  showIcon
                  className='mb-3'
                  message={`Development Reset Code: ${devCodeHint}`}
                />
              )}
              <Form.Item
                name='code'
                label='6-Digit Reset Code'
                rules={[{ required: true, message: 'Enter the 6-digit code' }]}
              >
                <Input placeholder='123456' maxLength={6} />
              </Form.Item>
              <Form.Item
                name='newPassword'
                label='New Password'
                rules={[
                  { required: true, message: 'Enter your new password' },
                  { min: 6, message: 'At least 6 characters' },
                ]}
              >
                <Input.Password placeholder='At least 6 characters' />
              </Form.Item>
              <Button type='primary' htmlType='submit' loading={resetLoading} block>
                Reset Password & Sign In
              </Button>
            </Form>
          )}
        </div>
      </Modal>
    </Container>
  )
}

export default Authentication
