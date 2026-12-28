import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialState = {
  currentCVId: null,
  title: '',
  personalDetails: {},
  experience: [],
  projects: [],
  academics: {},
  certifications: [],
  languages: [],
  customSection: { title: '', items: [] },
  hiddenSections: [],
  sectionOrder: ['experience', 'projects', 'academics'],
  targetJD: '',
  showQR: false,
  isPublic: true,
  template: 'template1',
  colorTheme: {
    primary: '#1f2937',
    accent: '#3b82f6',
  },
  font: 'inter',
}

export const useCVStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      _validateFn: null,
      registerValidator: fn => set({ _validateFn: fn }),
      clearValidator: () => set({ _validateFn: null }),

      setCurrentCVId: id => set({ currentCVId: id }),
      setTitle: title => set({ title }),
      setColorTheme: theme => set({ colorTheme: theme }),
      setFont: font => set({ font }),
      setTemplate: template => set({ template }),
      setPersonalDetails: data => set({ personalDetails: data }),
      setExperience: data => set({ experience: data }),
      setProjects: data => set({ projects: data }),
      setAcademics: data => set({ academics: data }),
      setCertifications: data => set({ certifications: data }),
      setLanguages: data => set({ languages: data }),
      setCustomSection: data => set({ customSection: data }),
      setSectionOrder: order => set({ sectionOrder: order }),
      setTargetJD: targetJD => set({ targetJD }),
      setShowQR: showQR => set({ showQR }),
      setIsPublic: isPublic => set({ isPublic }),

      toggleSectionVisibility: sectionKey => {
        const current = get().hiddenSections || []
        const exists = current.includes(sectionKey)
        set({
          hiddenSections: exists
            ? current.filter(k => k !== sectionKey)
            : [...current, sectionKey],
        })
      },

      loadCV: cvData =>
        set({
          currentCVId: cvData._id || null,
          title: cvData.title || '',
          personalDetails: cvData.personalDetails || {},
          experience: cvData.experience || [],
          projects: cvData.projects || [],
          academics: cvData.academics || {},
          certifications: cvData.certifications || [],
          languages: cvData.languages || [],
          customSection: cvData.customSection || { title: '', items: [] },
          hiddenSections: cvData.hiddenSections || [],
          sectionOrder:
            Array.isArray(cvData.sectionOrder) && cvData.sectionOrder.length > 0
              ? cvData.sectionOrder
              : ['experience', 'projects', 'academics'],
          targetJD: cvData.targetJD || '',
          showQR: Boolean(cvData.showQR),
          isPublic: cvData.isPublic !== false,
          template: cvData.template || 'template1',
          colorTheme: cvData.colorTheme || { primary: '#1f2937', accent: '#3b82f6' },
          font: cvData.font || 'inter',
        }),

      reset: () => set(initialState),
    }),
    {
      name: 'cv-storage',
      partialize: state =>
        Object.fromEntries(
          Object.entries(state).filter(
            ([key]) =>
              key !== '_validateFn' &&
              key !== 'registerValidator' &&
              key !== 'clearValidator'
          )
        ),
    }
  )
)
