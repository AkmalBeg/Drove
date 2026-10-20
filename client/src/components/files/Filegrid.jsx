import React from 'react'
import { useApp } from '../../context/AppContext'
import { Spinner } from '../ui/Spinner'
import { EmptyState } from '../ui/EmptyState'
import { foldercard } from '../../components/folder/foldercard'
const Filegrid = ({ onfolderclick, onpreviewfile,
    onsharefile, onrenamefile, onmovefile, ondeletefile }) => {

    const { folders, files, isDriveloading } = useApp()

    if (isDriveloading) {
        return (
            <div className='py-20 flex flex-col items-center justify-center gap-3
        text-slate-500'>
                <Spinner size='lg' className='text-orange-600' />
                <p className='text-sm font-semibold'> loading item...</p>
            </div>
        )
    }
    const hashfolder = folders && folders.length > 0;
    const hashfiles = files && files.length > 0;

    if (!hashfolder && !hashfiles) {
        return <EmptyState />
    }
    return (
        <div className='space-y-6'>
            {hashfolder && (
                <div >
                    <h3 className='text-xs font-semibold text-slate-400 uppercase tracking-wider
mb-3'
                    >Folders</h3>
                    <div className='grid grid-cols-1 sm:grid-cols-2
md:grid-cols-3 lg:grid-cols-4 gap-4'>
                        {folders.map((folder) => (
                            <foldercard
                                key={folder.id}
                                folder={folder}
                                onClick={onfolderclick}
                                onShare={(item) => onsharefile({ ...item, item_type: "folder" })}
                                onRename={(item) => onrenamefile({ ...item, item_type: "folder" })}
                                onMove={(item) => onmovefile({ ...item, item_type: "folder" })}
                                onDelete={(item) => ondeletefile({ ...item, item_type: "folder" })}
                            />


                        ))}

                    </div>

                </div>

            )}

{hashfiles(
               <div >
                    <h3 className='text-xs font-semibold text-slate-400 uppercase tracking-wider
mb-3'
                    >Filess</h3>
                    <div className='grid grid-cols-1 sm:grid-cols-2
md:grid-cols-3 lg:grid-cols-4 gap-4'>
    {files.map((file)=>(
        <filecard 
        key={file.id}
        onPreview={onpreviewfile}
        onShare={(item) => onsharefile({ ...item, item_type: "file" })}
                                onRename={(item) => onrenamefile({ ...item, item_type: "file" })}
                                onMove={(item) => onmovefile({ ...item, item_type: "file" })}
                                onDelete={(item) => ondeletefile({ ...item, item_type: "file" })}
                                />
    ))}
</div>


        </div>
    )
}
</div>
    )}
export default Filegrid