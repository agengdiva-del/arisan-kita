import React, { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { GroupIllustration, MemberAvatar } from './Illustrations';

export const PesanView: React.FC = () => {
  const { joinedArisans, messages, sendMessage } = useArisan();
  const [activeGroupId, setActiveGroupId] = useState<string>(
    joinedArisans[0]?.id || 'arisan-keluarga'
  );
  const [draft, setDraft] = useState('');

  const activeGroup = useMemo(
    () => joinedArisans.find((g) => g.id === activeGroupId) || joinedArisans[0],
    [joinedArisans, activeGroupId]
  );

  const groupMessages = useMemo(
    () => messages.filter((m) => m.arisanId === activeGroup?.id),
    [messages, activeGroup]
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !draft.trim()) return;
    sendMessage(activeGroup.id, draft);
    setDraft('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">Pesan & Diskusi Grup</h2>
        <p className="text-xs sm:text-sm text-[#56685E]">
          Koordinasi jadwal kumpul dan pengumuman otomatis hasil kocokan arisan
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Group Selector List */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E2ECE5] p-3 space-y-1.5">
          {joinedArisans.map((g) => {
            const active = g.id === activeGroup?.id;
            const lastMsg = [...messages].reverse().find((m) => m.arisanId === g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroupId(g.id)}
                className={`w-full rounded-xl p-3 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                  active ? 'bg-[#EAF5EE] border border-[#CBE7D5]' : 'hover:bg-[#F6FAF7]'
                }`}
              >
                <GroupIllustration variant={g.illustrationVariant} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#16221C] truncate">{g.name}</p>
                  <p className="text-xs text-[#56685E] truncate">
                    {lastMsg ? `${lastMsg.senderName}: ${lastMsg.text}` : `${g.members.length} anggota`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Chat Thread */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E2ECE5] flex flex-col min-h-[420px]">
          {activeGroup && (
            <>
              <div className="px-4 py-3 border-b border-[#EDF3EE] flex items-center gap-3">
                <GroupIllustration variant={activeGroup.illustrationVariant} size={40} />
                <div>
                  <h3 className="text-sm font-bold text-[#16221C]">{activeGroup.name}</h3>
                  <p className="text-xs text-[#56685E] tabular-nums">
                    {activeGroup.members.length} anggota aktif
                  </p>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px] bg-[#FAFDFB]">
                {groupMessages.length === 0 ? (
                  <p className="text-center text-xs text-[#56685E] py-10">
                    Belum ada pesan di grup ini. Mulai obrolan di bawah!
                  </p>
                ) : (
                  groupMessages.map((msg) =>
                    msg.isSystemAnnouncement ? (
                      <div
                        key={msg.id}
                        className="mx-auto max-w-md rounded-xl bg-[#EAF5EE] border border-[#CBE7D5] px-3.5 py-2.5 text-center text-xs text-[#08713C]"
                      >
                        <p className="font-bold">{msg.senderName}</p>
                        <p className="mt-0.5">{msg.text}</p>
                        <p className="mt-1 text-[10px] text-[#56685E]">{msg.time}</p>
                      </div>
                    ) : (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2.5 ${
                          msg.isCurrentUser ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {!msg.isCurrentUser && (
                          <MemberAvatar
                            variant={msg.avatarVariant}
                            name={msg.senderName}
                            size={32}
                          />
                        )}
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm ${
                            msg.isCurrentUser
                              ? 'bg-[#0B8E4C] text-white rounded-br-xs'
                              : 'bg-white border border-[#E2ECE5] text-[#16221C] rounded-bl-xs'
                          }`}
                        >
                          {!msg.isCurrentUser && (
                            <p className="text-[11px] font-bold text-[#0B8E4C] mb-0.5">
                              {msg.senderName}
                            </p>
                          )}
                          <p className="leading-relaxed">{msg.text}</p>
                          <p
                            className={`text-[10px] mt-1 text-right tabular-nums ${
                              msg.isCurrentUser ? 'text-white/75' : 'text-[#6B7F73]'
                            }`}
                          >
                            {msg.dateLabel} · {msg.time}
                          </p>
                        </div>
                      </div>
                    )
                  )
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="p-3 border-t border-[#EDF3EE] flex items-center gap-2 bg-white rounded-b-2xl"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Tulis pesan ke ${activeGroup.name}...`}
                  className="flex-1 rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] px-4 py-2.5 text-sm text-[#16221C] focus:outline-none focus:border-[#0B8E4C]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0B8E4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#08753E] disabled:opacity-50 min-h-[44px] cursor-pointer"
                  aria-label="Kirim pesan"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
