import { Divider, Steps } from 'antd'
import { useCVStore } from '../../store/useCVStore'
import { useNavigate } from 'react-router'

const DashboardSteps = ({ current, steps }) => {
  const navigate = useNavigate()
  const { _validateFn, personalDetails } = useCVStore()

  const hasRequiredPersonalDetails = () =>
    Boolean(
      personalDetails?.name?.trim() &&
        personalDetails?.email?.trim() &&
        personalDetails?.role?.trim() &&
        personalDetails?.overview?.trim() &&
        personalDetails?.address?.trim()
    )

  const handleStepClick = async index => {
    if (index < current) {
      navigate(steps[index].path)
      return
    }

    if (index > current && _validateFn) {
      try {
        await _validateFn()
      } catch {
        return
      }
    }

    // Prevent skipping Step 0 required Personal Details when jumping ahead
    if (index > 0 && !hasRequiredPersonalDetails()) {
      navigate(steps[0].path)
      return
    }

    navigate(steps[index].path)
  }

  return (
    <>
      {/* Desktop Full Stepper */}
      <div className='hidden md:block'>
        <Steps current={current} onChange={handleStepClick} items={steps} />
      </div>

      {/* Mobile Compact Stepper */}
      <div className='md:hidden grid grid-cols-4 gap-1.5'>
        {steps.map((step, idx) => {
          const isActive = idx === current
          const isCompleted = idx < current
          return (
            <button
              key={step.path}
              type='button'
              onClick={() => handleStepClick(idx)}
              className={`px-2 py-2 rounded-xl text-[11px] font-semibold border transition-all text-center cursor-pointer truncate ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                  : isCompleted
                  ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/70'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {idx + 1}. {step.title.split(' ')[0]}
            </button>
          )
        })}
      </div>

      <Divider className='my-3 border-slate-800' />
    </>
  )
}

export default DashboardSteps
