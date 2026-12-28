import { Button, Divider, Form, Input, Select } from 'antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useCVStore } from '../store/useCVStore'
import { useEffect, useMemo } from 'react'

const proficiencyOptions = [
  { label: 'Native / Bilingual', value: 'Native' },
  { label: 'Fluent (C1/C2)', value: 'Fluent' },
  { label: 'Professional Working (B2)', value: 'Professional' },
  { label: 'Conversational (B1)', value: 'Conversational' },
  { label: 'Basic (A1/A2)', value: 'Basic' },
]

// Smart parser for legacy single-string education (e.g. "BSc in CS, MIT (2018-2022)")
const parseLegacyEducationLine = line => {
  let text = line.trim()
  let year = ''
  const yearMatch = text.match(/\(([^)]*\d{4}[^)]*)\)\s*$/)
  if (yearMatch) {
    year = yearMatch[1].trim()
    text = text.slice(0, yearMatch.index).trim()
  }
  const parts = text.split(',').map(p => p.trim()).filter(Boolean)
  if (parts.length >= 2) {
    return {
      degree: parts[0],
      institution: parts.slice(1).join(', '),
      year,
      gpa: '',
    }
  }
  return {
    degree: text,
    institution: '',
    year,
    gpa: '',
  }
}

const Academics = () => {
  const [form] = Form.useForm()
  const {
    academics,
    setAcademics,
    certifications,
    setCertifications,
    languages,
    setLanguages,
    registerValidator,
    clearValidator,
  } = useCVStore()

  const initialValues = useMemo(() => {
    const hasPopulatedList =
      Array.isArray(academics?.educationList) &&
      academics.educationList.some(
        e => e && (e.degree?.trim() || e.institution?.trim() || e.year?.trim() || e.gpa?.trim())
      )

    let initialEducationList = [{}]
    if (hasPopulatedList) {
      initialEducationList = academics.educationList
    } else if (academics?.education?.trim()) {
      const lines = academics.education
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
      if (lines.length > 0) {
        initialEducationList = lines.map(parseLegacyEducationLine)
      }
    }

    return {
      educationList: initialEducationList,
      certifications: Array.isArray(certifications) ? certifications : [],
      languages: Array.isArray(languages) ? languages : [],
      'extracurricular-activity': academics?.['extracurricular-activity'] || '',
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const syncAll = allValues => {
    const rawList = Array.isArray(allValues?.educationList) ? allValues.educationList : []
    const cleanList = rawList.filter(
      item =>
        item &&
        (item.degree?.trim() ||
          item.institution?.trim() ||
          item.year?.trim() ||
          item.gpa?.trim())
    )
    const formatted = cleanList
      .map(item => {
        const parts = [
          item.degree,
          item.institution,
          item.year,
          item.gpa ? `GPA: ${item.gpa}` : '',
        ].filter(Boolean)
        return parts.join(' • ')
      })
      .join('\n')

    setAcademics({
      educationList: cleanList,
      education: formatted,
      'extracurricular-activity': allValues?.['extracurricular-activity'] || '',
    })

    const rawCerts = Array.isArray(allValues?.certifications) ? allValues.certifications : []
    setCertifications(
      rawCerts.filter(c => c && (c.name?.trim() || c.issuer?.trim() || c.date?.trim()))
    )

    const rawLangs = Array.isArray(allValues?.languages) ? allValues.languages : []
    setLanguages(rawLangs.filter(l => l && l.name?.trim()))
  }

  const handleValuesChange = (_, allValues) => {
    syncAll(allValues)
  }

  useEffect(() => {
    registerValidator(() => form.validateFields())
    return () => clearValidator()
  }, [registerValidator, clearValidator, form])

  return (
    <div className='w-full space-y-5'>
      <div>
        <h2 className='text-lg font-bold text-white'>Education, Certifications & Languages</h2>
        <p className='text-xs text-slate-400'>
          Add degrees, professional certifications, and spoken languages.
        </p>
      </div>

      <Form
        form={form}
        onValuesChange={handleValuesChange}
        initialValues={initialValues}
        layout='vertical'
      >
        {/* 1. Education History */}
        <Form.List name='educationList'>
          {(fields, { add, remove }) => (
            <div className='space-y-4 mb-6'>
              <span className='text-sm font-semibold text-slate-200 block'>
                Education History
              </span>

              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className='p-4 border border-slate-700 bg-slate-800/40 rounded-xl space-y-2'
                >
                  <div className='flex justify-between items-center'>
                    <span className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                      Degree #{name + 1}
                    </span>
                    {fields.length > 1 && (
                      <button
                        type='button'
                        onClick={() => {
                          remove(name)
                          setTimeout(() => syncAll(form.getFieldsValue()), 0)
                        }}
                        className='inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer'
                      >
                        <MinusCircleOutlined />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                    <Form.Item
                      {...restField}
                      name={[name, 'degree']}
                      label='Degree / Program'
                      className='mb-1'
                    >
                      <Input placeholder='e.g. BSc in Computer Science' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'institution']}
                      label='Institution'
                      className='mb-1'
                    >
                      <Input placeholder='e.g. BUET / UC Berkeley' />
                    </Form.Item>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                    <Form.Item
                      {...restField}
                      name={[name, 'year']}
                      label='Graduation Year / Duration'
                      className='mb-0'
                    >
                      <Input placeholder='e.g. 2020 - 2024' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'gpa']}
                      label='GPA / Grade (Optional)'
                      className='mb-0'
                    >
                      <Input placeholder='e.g. 3.85 / 4.00' />
                    </Form.Item>
                  </div>
                </div>
              ))}

              <Button type='dashed' onClick={() => add({})} icon={<PlusOutlined />}>
                Add Education
              </Button>
            </div>
          )}
        </Form.List>

        <Divider className='border-slate-800 my-5' />

        {/* 2. Certifications & Licenses */}
        <Form.List name='certifications'>
          {(fields, { add, remove }) => (
            <div className='space-y-3 mb-6'>
              <span className='text-sm font-semibold text-slate-200 block'>
                Certifications & Licenses (Optional)
              </span>

              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className='p-4 border border-slate-700 bg-slate-800/40 rounded-xl space-y-2'
                >
                  <div className='flex justify-between items-center'>
                    <span className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                      Certification #{name + 1}
                    </span>
                    <button
                      type='button'
                      onClick={() => {
                        remove(name)
                        setTimeout(() => syncAll(form.getFieldsValue()), 0)
                      }}
                      className='inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer'
                    >
                      <MinusCircleOutlined />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      label='Certification Name'
                      className='mb-0'
                    >
                      <Input placeholder='e.g. AWS Solutions Architect' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'issuer']}
                      label='Issuing Organization'
                      className='mb-0'
                    >
                      <Input placeholder='e.g. Amazon Web Services' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'date']}
                      label='Year'
                      className='mb-0'
                    >
                      <Input placeholder='e.g. 2024' />
                    </Form.Item>
                  </div>
                </div>
              ))}

              <Button type='dashed' onClick={() => add({})} icon={<PlusOutlined />}>
                Add Certification
              </Button>
            </div>
          )}
        </Form.List>

        <Divider className='border-slate-800 my-5' />

        {/* 3. Languages */}
        <Form.List name='languages'>
          {(fields, { add, remove }) => (
            <div className='space-y-3 mb-6'>
              <span className='text-sm font-semibold text-slate-200 block'>
                Languages (Optional)
              </span>

              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className='grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 border border-slate-700 bg-slate-800/40 rounded-xl'
                >
                  <Form.Item
                    {...restField}
                    name={[name, 'name']}
                    label='Language'
                    className='sm:col-span-6 mb-0'
                  >
                    <Input placeholder='e.g. English, Bengali' />
                  </Form.Item>
                  <Form.Item
                    {...restField}
                    name={[name, 'level']}
                    label='Proficiency'
                    className='sm:col-span-5 mb-0'
                  >
                    <Select placeholder='Select level' options={proficiencyOptions} />
                  </Form.Item>
                  <div className='sm:col-span-1 flex justify-end pt-5'>
                    <button
                      type='button'
                      onClick={() => {
                        remove(name)
                        setTimeout(() => syncAll(form.getFieldsValue()), 0)
                      }}
                      className='text-rose-400 hover:text-rose-300 cursor-pointer'
                    >
                      <MinusCircleOutlined />
                    </button>
                  </div>
                </div>
              ))}

              <Button type='dashed' onClick={() => add({ level: 'Fluent' })} icon={<PlusOutlined />}>
                Add Language
              </Button>
            </div>
          )}
        </Form.List>

        <Divider className='border-slate-800 my-5' />

        <Form.Item
          name='extracurricular-activity'
          label='Extracurricular Activities & Achievements'
        >
          <Input.TextArea
            rows={2}
            placeholder='e.g. Open Source Maintainer, Hackathon Winner 2024...'
          />
        </Form.Item>
      </Form>
    </div>
  )
}

export default Academics
