import { Form, Input, Select, Upload, Button, Avatar, message } from 'antd'
import { UserOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons'
import { useCVStore } from '../store/useCVStore'
import { useEffect, useState } from 'react'

const defaultSkillOptions = [
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'TypeScript', label: 'TypeScript' },
  { value: 'React.js', label: 'React.js' },
  { value: 'Next.js', label: 'Next.js' },
  { value: 'Node.js', label: 'Node.js' },
  { value: 'Express.js', label: 'Express.js' },
  { value: 'MongoDB', label: 'MongoDB' },
  { value: 'PostgreSQL', label: 'PostgreSQL' },
  { value: 'Tailwind CSS', label: 'Tailwind CSS' },
  { value: 'Git & GitHub', label: 'Git & GitHub' },
  { value: 'Python', label: 'Python' },
  { value: 'Docker', label: 'Docker' },
]

const PersonalDetails = () => {
  const [form] = Form.useForm()
  const { personalDetails, setPersonalDetails, registerValidator, clearValidator } = useCVStore()
  const [photoPreview, setPhotoPreview] = useState(personalDetails?.photo || '')
  const [messageApi, contextHolder] = message.useMessage()

  useEffect(() => {
    setPhotoPreview(personalDetails?.photo || '')
  }, [personalDetails?.photo])

  const handleValuesChange = (_, allValues) => {
    setPersonalDetails(allValues)
  }

  useEffect(() => {
    registerValidator(() => form.validateFields())
    return () => clearValidator()
  }, [registerValidator, clearValidator, form])

  // Image Upload handler with MIME validation & client-side 1:1 center-fit compression
  const handlePhotoUpload = file => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      messageApi.error('Please upload a valid image file (JPG, PNG, or WebP).')
      return Upload.LIST_IGNORE
    }
    if (file.size > 5 * 1024 * 1024) {
      messageApi.error('Image size must be under 5MB.')
      return Upload.LIST_IGNORE
    }

    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => {
        const SIZE = 300
        const minDim = Math.min(img.width, img.height)
        const sx = (img.width - minDim) / 2
        const sy = (img.height - minDim) / 2

        const canvas = document.createElement('canvas')
        canvas.width = SIZE
        canvas.height = SIZE
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, SIZE, SIZE)
        const compressed = canvas.toDataURL('image/jpeg', 0.86)

        setPhotoPreview(compressed)
        form.setFieldValue('photo', compressed)
        setPersonalDetails({ ...form.getFieldsValue(), photo: compressed })
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
    return false
  }

  const handleRemovePhoto = () => {
    setPhotoPreview('')
    form.setFieldValue('photo', '')
    setPersonalDetails({ ...form.getFieldsValue(), photo: '' })
  }

  const initialSkills = Array.isArray(personalDetails?.skills)
    ? personalDetails.skills
    : personalDetails?.skills
    ? personalDetails.skills.split(',').map(s => s.trim()).filter(Boolean)
    : []

  return (
    <div className='w-full space-y-5'>
      {contextHolder}
      <div>
        <h2 className='text-lg font-bold text-white'>Personal Details & Summary</h2>
        <p className='text-xs text-slate-400'>
          Add your contact information, career headline, and key skills.
        </p>
      </div>

      <Form
        form={form}
        layout='vertical'
        onValuesChange={handleValuesChange}
        initialValues={{
          ...personalDetails,
          skills: initialSkills,
          photo: personalDetails?.photo || '',
        }}
      >
        {/* Profile Photo Section */}
        <div className='flex items-center gap-4 mb-5 p-4 bg-slate-800/40 border border-slate-700/80 rounded-xl'>
          <Avatar
            size={64}
            src={photoPreview || undefined}
            icon={!photoPreview && <UserOutlined />}
            className='border border-slate-600 shadow-sm shrink-0'
          />
          <div className='flex flex-col gap-1.5'>
            <span className='text-sm font-medium text-slate-200'>
              Profile Photo <span className='text-xs text-slate-400 font-normal'>(Optional • Auto-cropped 1:1)</span>
            </span>
            <div className='flex items-center gap-2'>
              <Upload
                accept='image/*'
                showUploadList={false}
                beforeUpload={handlePhotoUpload}
              >
                <Button size='small' icon={<UploadOutlined />}>Upload Photo</Button>
              </Upload>
              {photoPreview && (
                <Button
                  size='small'
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleRemovePhoto}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>
        <Form.Item name='photo' hidden>
          <Input />
        </Form.Item>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-4'>
          <Form.Item
            name='name'
            label='Full Name'
            rules={[{ required: true, message: 'Full Name is required' }]}
          >
            <Input placeholder='John Doe' autoComplete='name' />
          </Form.Item>

          <Form.Item
            name='email'
            label='Email'
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email address' },
            ]}
          >
            <Input placeholder='john@example.com' autoComplete='email' />
          </Form.Item>

          <Form.Item
            name='role'
            label='Role / Headline'
            rules={[{ required: true, message: 'Role is required (e.g. Full Stack Developer)' }]}
          >
            <Input placeholder='Full Stack Developer' autoComplete='organization-title' />
          </Form.Item>

          <Form.Item name='phone' label='Phone Number'>
            <Input placeholder='+880 1700 000000' autoComplete='tel' />
          </Form.Item>
        </div>

        <Form.Item
          name='overview'
          label='Professional Summary'
          rules={[{ required: true, message: 'Please write a short professional summary' }]}
        >
          <Input.TextArea rows={3} placeholder='Brief summary about your expertise and career goals...' />
        </Form.Item>

        <Form.Item
          name='skills'
          label='Skills (Press Enter or choose suggestions)'
          rules={[{ required: true, message: 'Please add at least one skill' }]}
        >
          <Select
            mode='tags'
            style={{ width: '100%' }}
            placeholder='Add your skills (e.g. React, Node.js, Project Management)'
            options={defaultSkillOptions}
            tokenSeparators={[',']}
          />
        </Form.Item>

        <Form.Item
          name='address'
          label='Location / City'
          rules={[{ required: true, message: 'Location is required' }]}
        >
          <Input placeholder='Dhaka, Bangladesh' autoComplete='street-address' />
        </Form.Item>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-x-4 pt-1'>
          <Form.Item
            name='linkedin'
            label='LinkedIn URL'
            rules={[{ type: 'url', message: 'Enter valid URL' }]}
          >
            <Input placeholder='https://linkedin.com/in/...' autoComplete='url' />
          </Form.Item>
          <Form.Item
            name='github'
            label='GitHub URL'
            rules={[{ type: 'url', message: 'Enter valid URL' }]}
          >
            <Input placeholder='https://github.com/...' autoComplete='url' />
          </Form.Item>
          <Form.Item
            name='portfolio'
            label='Portfolio URL'
            rules={[{ type: 'url', message: 'Enter valid URL' }]}
          >
            <Input placeholder='https://yoursite.com' autoComplete='url' />
          </Form.Item>
        </div>
      </Form>
    </div>
  )
}

export default PersonalDetails
