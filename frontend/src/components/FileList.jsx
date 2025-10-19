
import React from 'react';
import { motion } from 'framer-motion';
import { FileText, CheckCircle, AlertCircle } from 'lucide-react';

const FileList = ({ files, selectedFile, onSelectFile }) => {
  if (!files || files.length === 0) {
    return null;
  }
  
  return (
    <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-2">
      {files.map((file, index) => {
        const isCompleted = file.totalDebt <= file.paidAmount;
        const isSelected = selectedFile?.id === file.id;

        return (
          <motion.div
            key={file.id}
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectFile(file)}
            className={`glass-effect rounded-xl p-4 cursor-pointer card-hover ${
              isSelected ? 'ring-2 ring-blue-400 bg-white/20' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg shrink-0 ${
                isCompleted ? 'bg-green-500/20' : 'bg-orange-500/20'
              }`}>
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="font-semibold text-white truncate">
                    {file.fileNumber}
                  </span>
                </div>
                <p className="text-sm text-white/80 truncate">
                  {file.personName} {file.personSurname}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-300">
                    {parseFloat(file.totalDebt || 0).toLocaleString('tr-TR')} ₺
                  </span>
                  {isCompleted && (
                    <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-300">
                      Tamamlandı
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default FileList;
  