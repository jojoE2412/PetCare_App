import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Footer from './Footer'

/**
 * MainLayout wraps all authenticated pages.
 * - Desktop: Sidebar (left) + main content area
 * - Mobile: Topbar (top) + main content area
 */
export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f0f7ff] flex">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Mobile Topbar */}
        <Topbar />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  )
}
