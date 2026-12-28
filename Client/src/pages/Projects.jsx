import { Button, Divider, Form, Input, Switch } from 'antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useCVStore } from '../store/useCVStore'
import { useEffect } from 'react'
import { filterValidProjects } from '../components/templates/templateHelpers'

const Projects = () => {
  const [form] = Form.useForm()
  const {
    projects,
    setProjects,
    customSection,
    setCustomSection,
    hiddenSections = [],
    toggleSectionVisibility,
    registerValidator,
    clearValidator,
  } = useCVStore()

  const isProjectsHidden = hiddenSections.includes('projects')

  const syncAll = allValues => {
    setProjects(filterValidProjects(allValues?.projects))
    const rawCustomItems = Array.isArray(allValues?.customItems) ? allValues.customItems : []
    const cleanCustomItems = rawCustomItems.filter(
      it => it && (it.heading?.trim() || it.subheading?.trim() || it.description?.trim())
    )
    setCustomSection({
      title: (allValues?.customTitle || '').trim(),
      items: cleanCustomItems,
    })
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
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
        <div>
          <h2 className='text-lg font-bold text-white'>Projects & Custom Section</h2>
          <p className='text-xs text-slate-400'>
            Showcase key projects or hide Projects if your role doesn't require a portfolio.
          </p>
        </div>

        <label className='inline-flex items-center gap-2 text-xs text-slate-300 bg-slate-800/60 border border-slate-700 px-3 py-1.5 rounded-xl cursor-pointer shrink-0'>
          <Switch
            size='small'
            checked={!isProjectsHidden}
            onChange={() => toggleSectionVisibility('projects')}
          />
          <span>{isProjectsHidden ? 'Projects Hidden' : 'Show Projects'}</span>
        </label>
      </div>

      <Form
        form={form}
        onValuesChange={handleValuesChange}
        initialValues={{
          projects: Array.isArray(projects) ? projects : [],
          customTitle: customSection?.title || '',
          customItems: Array.isArray(customSection?.items) ? customSection.items : [],
        }}
        layout='vertical'
      >
        <Form.List name='projects'>
          {(fields, { add, remove }) => (
            <>
              {fields.length === 0 && (
                <div className='mb-4 p-5 rounded-xl border border-dashed border-slate-700 bg-slate-800/30 text-center space-y-1'>
                  <p className='text-xs font-semibold text-slate-300'>
                    No projects added (Optional)
                  </p>
                  <p className='text-[11px] text-slate-400'>
                    Non-tech role? Feel free to skip this or add a Custom Section below (e.g. Awards, Publications).
                  </p>
                </div>
              )}

              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className='mb-5 p-4 border border-slate-700 bg-slate-800/40 rounded-xl space-y-3'
                >
                  <div className='flex justify-between items-center'>
                    <span className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                      Project #{name + 1}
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

                  <Form.Item
                    {...restField}
                    name={[name, 'title']}
                    label='Project Title'
                    className='mb-1'
                    rules={[{ required: true, message: 'Project title is required' }]}
                  >
                    <Input placeholder='e.g. Realtime Analytics Hub' />
                  </Form.Item>

                  <Form.Item
                    {...restField}
                    name={[name, 'description']}
                    label='Impact & Tech Stack'
                    className='mb-1'
                  >
                    <Input.TextArea
                      rows={2}
                      placeholder={'• Built live telemetry dashboard with WebSockets and Recharts.\n• Reduced reporting latency by 45%.'}
                    />
                  </Form.Item>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                    <Form.Item
                      {...restField}
                      name={[name, 'github']}
                      label='GitHub Link'
                      className='mb-0'
                      rules={[{ type: 'url', message: 'Enter a valid URL' }]}
                    >
                      <Input placeholder='https://github.com/username/project' />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'live']}
                      label='Live Demo Link'
                      className='mb-0'
                      rules={[{ type: 'url', message: 'Enter a valid URL' }]}
                    >
                      <Input placeholder='https://your-live-site.com' />
                    </Form.Item>
                  </div>
                </div>
              ))}

              <Form.Item>
                <Button
                  type='dashed'
                  onClick={() => add({})}
                  icon={<PlusOutlined />}
                >
                  Add Project
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>

        <Divider className='border-slate-800 my-6' />

        {/* Custom Optional Section (Awards, Volunteering, Publications, etc.) */}
        <div className='space-y-3'>
          <div>
            <h3 className='text-sm font-bold text-white'>Custom Section (Optional)</h3>
            <p className='text-xs text-slate-400'>
              Add Honors, Publications, Volunteering, or Patents.
            </p>
          </div>

          <Form.Item name='customTitle' label='Section Heading'>
            <Input placeholder='e.g. Awards & Honors, Publications, or Volunteering' />
          </Form.Item>

          <Form.List name='customItems'>
            {(fields, { add, remove }) => (
              <div className='space-y-3'>
                {fields.map(({ key, name, ...restField }) => (
                  <div
                    key={key}
                    className='p-4 border border-slate-700 bg-slate-800/30 rounded-xl space-y-2'
                  >
                    <div className='flex justify-between items-center'>
                      <span className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                        Item #{name + 1}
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

                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                      <Form.Item
                        {...restField}
                        name={[name, 'heading']}
                        label='Title / Award'
                        className='mb-1'
                      >
                        <Input placeholder='e.g. Dean’s List Honors' />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'subheading']}
                        label='Organization / Year'
                        className='mb-1'
                      >
                        <Input placeholder='e.g. IEEE • 2024' />
                      </Form.Item>
                    </div>
                    <Form.Item
                      {...restField}
                      name={[name, 'description']}
                      label='Details'
                      className='mb-0'
                    >
                      <Input.TextArea rows={2} placeholder='Brief description...' />
                    </Form.Item>
                  </div>
                ))}

                <Button
                  type='dashed'
                  onClick={() => add({})}
                  icon={<PlusOutlined />}
                >
                  Add Custom Item
                </Button>
              </div>
            )}
          </Form.List>
        </div>
      </Form>
    </div>
  )
}

export default Projects
