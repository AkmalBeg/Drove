import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header' 
import FolderModel from '../folder/foldermodel.jsx'

const Dashboard = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-500 flex flex-col">
      {/* sidebar */}
      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        oncreatefolderClick={() => setIsFolderModalOpen(true)}
      />

      {/* main content */}
      <div className="md:pl-64 flex flex-col flex-1">
        <Header onmobileToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* create folder modal */}
      <FolderModel
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
      />
    </div>
  )
}

export default Dashboard