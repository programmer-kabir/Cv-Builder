import { useNavigate } from 'react-router'
import CustomButton from '../ui/CustomButton'
import { ArrowLeftOutlined, ArrowRightOutlined, EyeOutlined } from '@ant-design/icons'
import { useCVStore } from '../../store/useCVStore'

const StepsNavigation = ({ current, setCurrent, steps, onOpenMobilePreview }) => {
  const navigate = useNavigate()
  const { _validateFn } = useCVStore()

  const handleNext = async () => {
    if (_validateFn) {
      try {
        await _validateFn()
      } catch {
        return
      }
    }
    setCurrent(current + 1)
    navigate(steps[current + 1].path)
  }

  const handlePreview = async () => {
    if (_validateFn) {
      try {
        await _validateFn()
      } catch {
        return
      }
    }
    navigate('/preview')
  }

  return (
    <div className='flex flex-wrap justify-between items-center gap-3 pt-2'>
      <div className='flex items-center gap-2'>
        {current > 0 && (
          <CustomButton
            onClick={() => {
              setCurrent(current - 1)
              navigate(steps[current - 1].path)
            }}
            label='Back'
            variant='outline'
            icon={<ArrowLeftOutlined />}
          />
        )}
        {onOpenMobilePreview && (
          <div className='lg:hidden'>
            <CustomButton
              onClick={onOpenMobilePreview}
              label='Preview'
              variant='outline'
              icon={<EyeOutlined />}
            />
          </div>
        )}
      </div>

      <div className='flex items-center gap-3 ml-auto'>
        {current < steps.length - 1 && (
          <CustomButton
            onClick={handleNext}
            label='Next Step'
            variant='primary'
            icon={<ArrowRightOutlined />}
            styles='px-6 sm:px-7'
          />
        )}
        {current === steps.length - 1 && (
          <CustomButton
            onClick={handlePreview}
            label='Final Preview'
            variant='primary'
            icon={<EyeOutlined />}
            styles='px-6 sm:px-7 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
          />
        )}
      </div>
    </div>
  )
}

export default StepsNavigation
