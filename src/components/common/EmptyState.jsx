import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title = 'Chưa có dữ liệu', description = '', action = null }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[#D8CBB8] bg-[#FFFDF7]">
      <div className="w-12 h-12 flex items-center justify-center bg-[#F8F3E8] border border-[#EAE0CE] text-[#A4412A] mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="font-serif text-lg font-semibold text-[#29231D]">{title}</h4>
      {description && <p className="text-sm text-[#493428]/75 mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
