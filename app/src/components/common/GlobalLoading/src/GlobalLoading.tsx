import './GlobalLoading.scss'

const appTitle = import.meta.env.VITE_APP_TITLE_UP

export const GlobalLoadingComponent: React.FC = () => {
  return (
    <div className="center-loading">
      <div className="loading-title">{appTitle}</div>
      <div className="progress-bar"></div>
    </div>
  )
}
