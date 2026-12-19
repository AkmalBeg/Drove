
import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { CheckIcon, CopyIcon, Loader2Icon, XIcon } from 'lucide-react'
import api from '../../config/api.js'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const Sharemodal = ({ item, isopen, onclose }) => {
  const [copied, setcopied] = useState(false)
  const [genratelink, setgenratelink] = useState('')
  const [sharelink, setsharelink] = useState(null)
  const [isloading, setisloading] = useState(false)

  const getcreatedlink = useCallback(async () => {
    if (!item) return

    const resourceId = item._id || item.id

    if (!resourceId) {
      toast.error('File or folder ID is missing')
      console.error('Share item:', item)
      return
    }

    setisloading(true)

    try {
      const { data } = await api.post('/api/shares', {
        resourceType: item.item_type === 'folder' ? 'folder' : 'file',
        resourceId,
      })

      // Backend returns { share: { _id, token } }
      const share = data.share

      if (!share?.token) {
        throw new Error('Share token was not generated')
      }

      // Open public link through the React frontend route
      const link = `${window.location.origin}/s/${share.token}`

      setgenratelink(link)
      setsharelink(share._id)

      toast.success('Share link generated!')

    } catch (err) {
      console.error('Share generation error:', err.response?.data || err)

      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Error generating share link'
      )
    } finally {
      setisloading(false)
    }
  }, [item])

  useEffect(() => {
    if (isopen && item) {
      setcopied(false)
      setgenratelink('')
      setsharelink(null)
      getcreatedlink()
    }
  }, [isopen, item, getcreatedlink])

  const copyToclipboard = async () => {
    if (!genratelink) return

    try {
      await navigator.clipboard.writeText(genratelink)
      setcopied(true)
      toast.success('Link copied to clipboard')

      setTimeout(() => setcopied(false), 2000)
    } catch {
      toast.error('Could not copy link')
    }
  }

  const handledeletelink = async () => {
    if (!sharelink) return

    try {
      await api.delete(`/api/shares/${sharelink}`)

      toast.success('Share link deleted')
      setgenratelink('')
      setsharelink(null)
      onclose()

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Error deleting share link'
      )
    }
  }

  return (
    <Modal
      isOpen={isopen}
      onClose={onclose}
      title={`Share "${item?.name || item?.original_name || ''}"`}
    >
      <div className="space-y-4">

        <div className="flex items-center gap-3 p-3 rounded-xl bg-orange-50/60">
          <div>
            <p className="text-xs font-medium text-slate-800">
              Anyone with this link
            </p>

            <p className="text-[11px] text-slate-500">
              can view and download this {item?.item_type === 'folder' ? 'folder' : 'file'}
            </p>
          </div>
        </div>

        {isloading ? (
          <div className="py-6 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2Icon className="size-5 animate-spin text-orange-600" />
            <span className="text-xs font-medium">
              Generating the link...
            </span>
          </div>

        ) : genratelink ? (
          <div className="space-y-4">

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Shareable link
              </label>

              <div className="flex items-center gap-2">
                <Input
                  value={genratelink}
                  readOnly
                  className="bg-slate-50 text-xs text-slate-700 select-all"
                />

                <Button
                  variant="primary"
                  className="shrink-0"
                  onClick={copyToclipboard}
                >
                  {copied ? (
                    <>
                      <CheckIcon className="size-4" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="size-4" />
                      <span>Copy link</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-end gap-2">
              <span>Want to revoke access?</span>

              <XIcon
                onClick={handledeletelink}
                className="size-4 hover:text-red-600 cursor-pointer"
              />
            </div>

          </div>
        ) : (
          <div className="py-4 text-center">
            <Button
              variant="primary"
              onClick={getcreatedlink}
              isLoading={isloading}
            >
              Generate share link
            </Button>
          </div>
        )}

      </div>
    </Modal>
  )
}

export default Sharemodal
