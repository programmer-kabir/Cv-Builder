import mongoose from 'mongoose'

const cvSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'My CV',
    },
    personalDetails: {
      name: String,
      email: String,
      phone: String,
      role: String,
      overview: String,
      skills: mongoose.Schema.Types.Mixed,
      address: String,
      photo: String,
      linkedin: String,
      github: String,
      portfolio: String,
    },
    experience: [
      {
        position: String,
        company: String,
        startDate: String,
        endDate: String,
        isCurrent: Boolean,
        duration: String,
        description: String,
      },
    ],
    projects: [
      {
        title: String,
        description: String,
        github: String,
        live: String,
      },
    ],
    academics: {
      education: String,
      educationList: [
        {
          degree: String,
          institution: String,
          year: String,
          gpa: String,
        },
      ],
      'extracurricular-activity': String,
    },
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
        url: String,
      },
    ],
    languages: [
      {
        name: String,
        level: String,
      },
    ],
    customSection: {
      title: String,
      items: [
        {
          heading: String,
          subheading: String,
          description: String,
        },
      ],
    },
    hiddenSections: {
      type: [String],
      default: [],
    },
    sectionOrder: {
      type: [String],
      default: ['experience', 'projects', 'academics'],
    },
    targetJD: {
      type: String,
      default: '',
    },
    showQR: {
      type: Boolean,
      default: false,
    },
    template: {
      type: String,
      default: 'template1',
    },
    colorTheme: {
      primary: { type: String, default: '#1f2937' },
      accent: { type: String, default: '#3b82f6' },
    },
    font: {
      type: String,
      default: 'inter',
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

const CV = mongoose.model('CV', cvSchema)

export default CV
