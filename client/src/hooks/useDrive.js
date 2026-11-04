import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import api from '../config/api.js'

const isFolderitem = (item) =>
  item?.item_type === 'folder' ||
  (!item?.mime_type && !item?.mine_type && item?.path !== undefined)

const getEndpoint = (item) => (isFolderitem(item) ? 'folder' : 'files')
const getId = (item) => item?.id ?? item

export function useDrive() {
  const {
    currentFolderId,
    uploading,
    setUploading,
    uploadProgress,
    setUploadProgress,
    fetchDrovecontent,
    refreshUser,
  } = useApp()

  const activeFolder = currentFolderId ?? null

  const runaction = async (apiCall, successmsg, errormsg, aftersuccess) => {
    try {
      const res = await apiCall
      if (successmsg) toast.success(successmsg)
      if (aftersuccess) await aftersuccess(res.data)
      return true
    } catch (err) {
      toast.error(err.response?.data?.error || errormsg)
      return false
    }
  }

  const uploadFiles = async (filelist, folder_id = activeFolder) => {
    if (!filelist?.length) return
    setUploading(true)
    setUploadProgress(0)

    const totalsize = Array.from(filelist).reduce((acc, f) => acc + (f.size || 0), 0)
    const step = 92 / Math.max(12, totalsize / 409715.2)
    const interval = setInterval(() => {
      setUploadProgress((p) => (p >= 92 ? p : Math.min(92, p + step)))
    }, 100)

    const formdata = new FormData()
    Array.from(filelist).forEach((f) => formdata.append('files', f))
    if (folder_id) formdata.append('folder_id', folder_id)

    try {
      const { data } = await api.post('/api/files/upload', formdata)
      clearInterval(interval)
      setUploadProgress(100)
      await new Promise((r) => setTimeout(r, 300))
      toast.success(`${data.files.length} files uploaded successfully`)
      await fetchDrovecontent(folder_id)
      await refreshUser()
    } catch (err) {
      toast.error(err.response?.data?.error || 'file upload failed')
    } finally {
      clearInterval(interval)
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const createFolder = (name, parent_id = activeFolder) =>
    runaction(
      api.post('/api/folder', { name, parent_id }),
      'folder created',
      'error creating folder',
      () => fetchDrovecontent(parent_id)
    )

  const renameItem = (item, newname) => {
    const isFolder = isFolderitem(item)
    return runaction(
      api.post(`/api/${getEndpoint(item)}/${getId(item)}/rename`, { name: newname }),
      `${isFolder ? 'folder' : 'file'} renamed`,
      'Error renaming item',
      () => fetchDrovecontent(activeFolder)
    )
  }

  const moveItem = (item, targetfolderId) => {
    const isFolder = isFolderitem(item)
    const payload = isFolder
      ? { target_parent: targetfolderId }
      : { target_folder: targetfolderId }
    return runaction(
      api.post(`/api/${getEndpoint(item)}/${getId(item)}/move`, payload),
      `${isFolder ? 'folder' : 'file'} moved`,
      'Error moving item',
      () => fetchDrovecontent(activeFolder)
    )
  }

  const deleteitem = (item) => {
    const isFolder = isFolderitem(item)
    return runaction(
      api.delete(`/api/${getEndpoint(item)}/${getId(item)}`),
      `${isFolder ? 'folder' : 'file'} moved to trash`,
      'Error deleting item',
      () => fetchDrovecontent(activeFolder)
    )
  }

  const restoreitem = (item) =>
    runaction(
      api.post(`/api/${getEndpoint(item)}/${getId(item)}/restore`),
      'item restored',
      'Error restoring item',
      () => fetchDrovecontent(activeFolder)
    )

  const deletepermanent = (item) =>
    runaction(
      api.delete(`/api/${getEndpoint(item)}/${getId(item)}/permanent`),
      'deleted permanently',
      'Error deleting item',
      () => fetchDrovecontent(activeFolder)
    )

  return {
    uploadFiles,
    createFolder,
    renameItem,
    restoreitem,
    moveItem,
    deleteitem,
    deletepermanent,
    uploading,
    uploadProgress,
  }
}