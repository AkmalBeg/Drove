import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import api from '../config/api.js'

const AppContext = createContext()

const ROOT_BREADCRUMB = [{ id: null, name: 'My Drive' }]
const errmessage = (error, fallback) =>
  error.response?.data?.error?.message || fallback

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const [currentFolderId, setCurrentFolderId] = useState(null)
  const [currentFolder, setCurrentFolder] = useState(null)
  const [breadcrumbs, setBreadcrumbs] = useState(ROOT_BREADCRUMB)
  const [files, setFiles] = useState([])
  const [folders, setFolders] = useState([])
  const [isDriveloading, setIsDriveLoading] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name_asc')

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/api/auth/me')
      setUser(data.user)
      return data.user
    } catch (error) {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [refreshUser])

  const AuthAction = async (requestFn, successmsg, errorfallback) => {
    try {
      const { data } = await requestFn()
      setUser(data.user)
      if (successmsg) toast.success(successmsg)
      return true
    } catch (error) {
      toast.error(errmessage(error, errorfallback))
      return false
    }
  }

  const login = (email, password) =>
    AuthAction(
      () => api.post('/api/auth/login', { email, password }),
      'Login Success',
      'Login Failed'
    )

  const register = (name, email, password) =>
    AuthAction(
      () => api.post('/api/auth/register', { name, email, password }),
      'Registration Success',
      'Registration Failed'
    )

  const logout = async () => {
    try {
      await api.post('/api/auth/logout')
      setUser(null)
    } catch (error) {
      toast.error(errmessage(error, 'Logout Failed'))
    }
  }

   const fetchDrovecontent = useCallback(
    async (folderId = currentFolderId, search = searchQuery, sort = sortBy) => {
      if (!user) return
      if (folderId === 'undefined') folderId = null     // <-- the new line
      setIsDriveLoading(true)
      try {
        const parentparams = folderId || 'null'
        const [foldersRes, filesRes, detailRes] = await Promise.all([
          api.get('/api/folders', { params: { parent_id: parentparams } }),
          api.get('/api/files', { params: { parent_id: parentparams, search, sort } }),
          folderId ? api.get(`/api/folders/${folderId}`) : null,
        ])
        setFolders(foldersRes.data.folders)
        setFiles(filesRes.data.files)
        setBreadcrumbs(detailRes?.data?.breadcrumbs || ROOT_BREADCRUMB)
        setCurrentFolder(detailRes ? detailRes.data : null)
      } catch (error) {
        toast.error(errmessage(error, 'Failed to fetch drive content'))
      } finally {
        setIsDriveLoading(false)
      }
    },
    [user, currentFolderId, searchQuery, sortBy]
  )

  useEffect(() => {
    if (user) fetchDrovecontent()
  }, [fetchDrovecontent, user])

  const value = {
    user,
    setUser,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
    uploading,
    uploadProgress,
    setUploading,
    setUploadProgress,
    refreshUser,
    currentFolderId,
    setCurrentFolderId,
    currentFolder,
    setCurrentFolder,
    breadcrumbs,
    setBreadcrumbs,
    files,
    setFiles,
    folders,
    setFolders,
    isDriveloading,
    setIsDriveLoading,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    fetchDrovecontent,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)