import { Button, Form, Input, Switch } from 'antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useCVStore } from '../store/useCVStore'
import { useEffect, useMemo } from 'react'
import { filterValidExperience } from '../components/templates/templateHelpers'

const parseInitialExperience = list => {
  if (!Array.isArray(list) || list.length === 0) return []
  return list.map(item => {
    if (!item) return {}
    if (item.startDate || item.endDate || typeof item.isCurrent === 'boolean') {
      return item
    }
    const rawDuration = (item.duration || '').trim()
    if (!rawDuration) return item
    const parts = rawDuration.split(/\s*[-–—]\s*/)
    const startDate = parts[0]?.trim() || ''
    const endPart = parts[1]?.trim() || ''
    const isCurrent = /present|current|now/i.test(endPart)
    return {
      ...item,
      startDate,
      endDate: isCurrent ? '' : endPart,
      isCurrent,
    }
  })
}

const Experience = () => {
  const [form] = Form.useForm()
  const {
    experience,
    setExperience,
    hiddenSections = [],
    toggleSectionVisibility,
    registerValidator,
    clearValidator,
  } = useCVStore()

  const isHidden = hiddenSections.includes('experience')

  const initialExperiences = useMemo(
    () => parseInitialExperience(experience),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const syncExperiences = list => {
    const normalized = (Array.isArray(list) ? list : []).map(item => {
      if (!item) return item
      const start = (item.startDate || '').trim()
      const end = item.isCurrent ? 'Present' : (item.endDate || '').trim()
      const builtDuration =
        start && end ? `${start} - ${end}` : start || end || item.duration || ''
      return {
        ...item,
        duration: builtDuration,
      }
    })
    setExperience(filterValidExperience(normalized))
  }

  const handleValuesChange = (_, allValues) => {
    syncExperiences(allValues?.experiences)
  }

  const insertBullet = index => {
    const currentList = form.getFieldValue('experiences') || []
    const currentText = currentList[index]?.description || ''
    const updatedText = currentText
      ? `${currentText.trimEnd()}\n• `
      : '• '
    const nextList = [...currentList]
    nextList[index] = { ...nextList[index], description: updatedText }
    form.setFieldValue('experiences', nextList)
    syncExperiences(nextList)
  }

  useEffect(() => {
    registerValidator(() => form.validateFields())
    return () => clearValidator()
  }, [registerValidator, clearValidator, form])

  return (
    <div className='w-full space-y-5'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
        <div>
          <h2 className='text-lg font-bold text-white'>Work Experience</h2>
          <p className='text-xs text-slate-400'>
            Add relevant roles, internships, or volunteer experience (optional for students/freshers).
          </p>
        </div>

        <label className='inline-flex items-center gap-2 text-xs text-slate-300 bg-slate-800/60 border border-slate-700 px-3 py-1.5 rounded-xl cursor-pointer shrink-0'>
          <Switch
            size='small'
            checked={!isHidden}
            onChange={() => toggleSectionVisibility('experience')}
          />
          <span>{isHidden ? 'Hidden on CV' : 'Visible on CV'}</span>
        </label>
      </div>

      <Form
        form={form}
        onValuesChange={handleValuesChange}
        initialValues={{ experiences: initialExperiences }}
        layout='vertical'
      >
        <Form.List name='experiences'>
          {(fields, { add, remove }) => (
            <>
              {fields.length === 0 && (
                <div className='mb-4 p-5 rounded-xl border border-dashed border-slate-700 bg-slate-800/30 text-center space-y-1'>
                  <p className='text-xs font-semibold text-slate-300'>
                    No experience entries added
                  </p>
                  <p className='text-[11px] text-slate-400'>
                    Fresh graduate or switching fields? You can skip this step or click "+ Add Experience" below.
                  </p>
                </div>
              )}

              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className='w-full mb-5 p-4 border border-slate-700 bg-slate-800/40 rounded-xl space-y-3'
                >
                  <div className='flex justify-between items-center'>
                    <span className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                      Role #{name + 1}
                    </span>
                    <button
                      type='button'
                      onClick={() => {
                        remove(name)
                        setTimeout(() => syncExperiences(form.getFieldValue('experiences')), 0)
                      }}
                      className='inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer'
                    >
                      <MinusCircleOutlined />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                    <Form.Item
                      {...restField}
                      name={[name, 'position']}
                      label='Position / Job Title'
                      className='mb-1'
                      rules={[{ required: true, message: 'Position is required' }]}
                    >
                      <Input placeholder='e.g. Senior Frontend Engineer' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'company']}
                      label='Company / Organization'
                      className='mb-1'
                      rules={[{ required: true, message: 'Company is required' }]}
                    >
                      <Input placeholder='e.g. Acme Tech' />
                    </Form.Item>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 items-end'>
                    <Form.Item
                      {...restField}
                      name={[name, 'startDate']}
                      label='Start Date'
                      className='mb-1'
                      rules={[{ required: true, message: 'Start date is required' }]}
                    >
                      <Input placeholder='e.g. Jan 2022' />
                    </Form.Item>
                    <Form.Item noStyle shouldUpdate>
                      {({ getFieldValue }) => {
                        const isCur = Boolean(getFieldValue(['experiences', name, 'isCurrent']))
                        return (
                          <Form.Item
                            {...restField}
                            name={[name, 'endDate']}
                            label='End Date'
                            className='mb-1'
                          >
                            <Input
                              placeholder={isCur ? 'Present' : 'e.g. Dec 2024'}
                              disabled={isCur}
                            />
                          </Form.Item>
                        )
                      }}
                    </Form.Item>
                    <div className='flex items-center gap-2 h-8 px-3 mb-1 rounded-lg bg-slate-900/70 border border-slate-700/70'>
                      <Form.Item
                        {...restField}
                        name={[name, 'isCurrent']}
                        valuePropName='checked'
                        noStyle
                      >
                        <Switch
                          size='small'
                          onChange={checked => {
                            if (checked) {
                              form.setFieldValue(['experiences', name, 'endDate'], '')
                            }
                            setTimeout(() => syncExperiences(form.getFieldValue('experiences')), 0)
                          }}
                        />
                      </Form.Item>
                      <span className='text-xs text-slate-300'>Currently work here</span>
                    </div>
                  </div>

                    <div className='space-y-1'>
                      <div className='flex items-center justify-between'>
                        <span className='text-xs font-medium text-slate-300'>
                          Key Achievements & Responsibilities (ATS Boost)
                        </span>
                        <button
                          type='button'
                          onClick={() => insertBullet(name)}
                          className='text-[11px] font-semibold text-blue-400 hover:text-blue-300 cursor-pointer'
                        >
                          + Add Bullet (•)
                        </button>
                      </div>
                      <Form.Item
                        {...restField}
                        name={[name, 'description']}
                        className='mb-0'
                      >
                        <Input.TextArea
                          rows={3}
                          placeholder={'• Led React 19 migration, cutting load time by 40% for 500K users.\n• Mentored 4 junior developers and standardized CI/CD workflows.'}
                        />
                      </Form.Item>
                    </div>
                  </div>
              ))}

              <Form.Item className='mb-0'>
                <Button
                  type='dashed'
                  onClick={() => add({ isCurrent: false })}
                  icon={<PlusOutlined />}
                >
                  Add Experience
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form>
    </div>
  )
}

export default Experience
