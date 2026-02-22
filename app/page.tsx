'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { crawlWebsite } from '@/lib/ragKnowledgeBase'
import { cn } from '@/lib/utils'
import { FiPhone, FiPhoneOff, FiMic, FiMicOff, FiClock, FiUsers, FiSettings, FiSearch, FiDownload, FiPlus, FiTrash2, FiChevronDown, FiChevronUp, FiActivity, FiGlobe, FiBarChart2, FiPhoneIncoming, FiPhoneMissed, FiMessageSquare, FiHome, FiFileText, FiCheck, FiX, FiAlertCircle, FiLoader } from 'react-icons/fi'

// ============================================================
// Constants
// ============================================================
const AGENT_ID = '699b0b6d48ce0d7aab69998a'
const RAG_ID = '699b0b5b3dc9e9e528285c79'

const THEME_VARS = {
  '--background': '210 20% 97%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 100%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--accent': '210 40% 92%',
  '--accent-foreground': '222 47% 11%',
} as React.CSSProperties

// ============================================================
// Mock Data
// ============================================================
interface MockCall {
  id: string
  time: string
  date: string
  callerName: string
  callerPhone: string
  duration: string
  durationSec: number
  status: 'answered' | 'lead_captured' | 'missed'
  summary: string
  transcript: string
  callReason: string
}

const MOCK_CALLS: MockCall[] = [
  { id: '1', time: '9:12 AM', date: '2026-02-22', callerName: 'Sarah Mitchell', callerPhone: '(555) 234-8901', duration: '3:24', durationSec: 204, status: 'lead_captured', summary: 'Interested in premium cleaning package for 3-bedroom home. Requested a quote and callback for Saturday appointment.', transcript: 'Agent: Thank you for calling! How can I help?\nCaller: Hi, I need a quote for house cleaning.\nAgent: Of course! How many bedrooms?\nCaller: Three bedrooms, two bathrooms.\nAgent: Our premium package covers that. Can I get your info for a callback?\nCaller: Sure, Sarah Mitchell, 555-234-8901.', callReason: 'Service inquiry - Cleaning quote' },
  { id: '2', time: '9:45 AM', date: '2026-02-22', callerName: 'Unknown', callerPhone: '(555) 876-5432', duration: '1:08', durationSec: 68, status: 'answered', summary: 'Asked about business hours and location. Provided Saturday hours and street address.', transcript: 'Agent: Good morning! How can I help?\nCaller: What are your hours on Saturday?\nAgent: We are open Saturday 9 AM to 5 PM.\nCaller: And where are you located?\nAgent: 123 Main Street, Suite 200. Thank you for calling!', callReason: 'Hours & location inquiry' },
  { id: '3', time: '10:15 AM', date: '2026-02-22', callerName: 'James Rodriguez', callerPhone: '(555) 345-6789', duration: '4:52', durationSec: 292, status: 'lead_captured', summary: 'Looking for commercial office cleaning, 5 days a week. Has a 10,000 sqft office. Wants an on-site estimate.', transcript: 'Agent: Thank you for calling! How can I assist you today?\nCaller: I manage a large office and need regular cleaning.\nAgent: We offer commercial cleaning! How large is the space?\nCaller: About 10,000 square feet, five days a week.\nAgent: Perfect. I can schedule a free on-site estimate. What name should I use?\nCaller: James Rodriguez.', callReason: 'Commercial cleaning estimate' },
  { id: '4', time: '10:42 AM', date: '2026-02-22', callerName: 'Unknown', callerPhone: '(555) 111-2233', duration: '0:00', durationSec: 0, status: 'missed', summary: 'Call was not answered. No voicemail left.', transcript: '', callReason: 'Missed call' },
  { id: '5', time: '11:03 AM', date: '2026-02-22', callerName: 'Maria Chen', callerPhone: '(555) 987-6543', duration: '2:15', durationSec: 135, status: 'answered', summary: 'Called to reschedule her Thursday cleaning to Friday. Updated the appointment successfully.', transcript: 'Agent: Hello! How can I help?\nCaller: I need to reschedule my Thursday cleaning.\nAgent: Sure! What day works better?\nCaller: Can we move it to Friday?\nAgent: Friday is available. I have updated your appointment. Anything else?\nCaller: No, that is all. Thank you!', callReason: 'Appointment reschedule' },
  { id: '6', time: '11:30 AM', date: '2026-02-22', callerName: 'Tom Baker', callerPhone: '(555) 444-5566', duration: '5:17', durationSec: 317, status: 'lead_captured', summary: 'Inquired about move-out cleaning services. Needs deep clean for a 2-bedroom apartment by end of month. Captured lead info for follow-up.', transcript: 'Agent: Thank you for calling! How may I assist you?\nCaller: I am moving out and need a deep clean.\nAgent: We offer move-out cleaning packages! When do you need it?\nCaller: By the end of this month. Two-bedroom apartment.\nAgent: Got it. Can I get your contact info for a follow-up quote?\nCaller: Tom Baker, 555-444-5566.', callReason: 'Move-out cleaning inquiry' },
  { id: '7', time: '12:01 PM', date: '2026-02-22', callerName: 'Unknown', callerPhone: '(555) 222-3344', duration: '0:00', durationSec: 0, status: 'missed', summary: 'Missed call. No voicemail.', transcript: '', callReason: 'Missed call' },
  { id: '8', time: '12:45 PM', date: '2026-02-22', callerName: 'Lisa Park', callerPhone: '(555) 678-9012', duration: '1:55', durationSec: 115, status: 'answered', summary: 'Asked about pricing for weekly residential cleaning. Quoted standard rates and emailed price sheet.', transcript: 'Agent: Good afternoon! How can I help you?\nCaller: How much is weekly cleaning?\nAgent: Our weekly residential starts at $120 per visit for a standard home.\nCaller: Can you email me the full price list?\nAgent: Of course! What is your email?\nCaller: lisa.park@email.com\nAgent: Sent! Let us know if you have questions.', callReason: 'Pricing inquiry' },
  { id: '9', time: '1:20 PM', date: '2026-02-22', callerName: 'David Wilson', callerPhone: '(555) 555-7890', duration: '3:02', durationSec: 182, status: 'lead_captured', summary: 'Wants carpet cleaning for a 4-bedroom house. Scheduled an in-home estimate for next Tuesday.', transcript: 'Agent: Hello! How can I assist you today?\nCaller: Do you do carpet cleaning?\nAgent: Yes, we do! How many rooms need carpet cleaning?\nCaller: Four bedrooms.\nAgent: I can schedule a free estimate. How about Tuesday?\nCaller: Tuesday works. David Wilson, 555-555-7890.', callReason: 'Carpet cleaning estimate' },
  { id: '10', time: '2:05 PM', date: '2026-02-22', callerName: 'Amy Foster', callerPhone: '(555) 321-0987', duration: '2:30', durationSec: 150, status: 'answered', summary: 'Called to confirm her appointment for tomorrow morning. Confirmed 9 AM time slot.', transcript: 'Agent: Thank you for calling!\nCaller: I just want to confirm my appointment for tomorrow.\nAgent: Let me check. Yes, you are confirmed for 9 AM tomorrow.\nCaller: Great, thank you!', callReason: 'Appointment confirmation' },
  { id: '11', time: '2:38 PM', date: '2026-02-22', callerName: 'Robert Kim', callerPhone: '(555) 654-3210', duration: '6:12', durationSec: 372, status: 'lead_captured', summary: 'Interested in recurring office cleaning contract. Has 3 offices across the city. Wants a proposal by Friday.', transcript: 'Agent: Good afternoon! How can I help?\nCaller: We need cleaning for multiple office locations.\nAgent: We handle multi-site contracts! How many locations?\nCaller: Three offices. Can you send a proposal?\nAgent: Absolutely. I will have one ready by Friday. Your name and email?\nCaller: Robert Kim, rkim@company.com.', callReason: 'Multi-site cleaning contract' },
  { id: '12', time: '3:10 PM', date: '2026-02-22', callerName: 'Unknown', callerPhone: '(555) 777-8888', duration: '0:45', durationSec: 45, status: 'answered', summary: 'Quick question about whether we service the north side of town. Confirmed we do.', transcript: 'Agent: Hello!\nCaller: Do you service the north side of town?\nAgent: Yes, we cover the entire metro area including the north side.\nCaller: Thanks!', callReason: 'Service area inquiry' },
  { id: '13', time: '3:45 PM', date: '2026-02-22', callerName: 'Unknown', callerPhone: '(555) 999-0001', duration: '0:00', durationSec: 0, status: 'missed', summary: 'Missed call. No message left.', transcript: '', callReason: 'Missed call' },
  { id: '14', time: '4:10 PM', date: '2026-02-22', callerName: 'Jennifer Adams', callerPhone: '(555) 123-4567', duration: '2:48', durationSec: 168, status: 'answered', summary: 'Called about eco-friendly cleaning products. Confirmed we use green certified products. Very satisfied with the information.', transcript: 'Agent: Thank you for calling!\nCaller: Do you use eco-friendly cleaning products?\nAgent: Yes! All our products are green certified and non-toxic.\nCaller: That is exactly what I was looking for. Thank you!\nAgent: Happy to help! Would you like to schedule a service?\nCaller: Not today, but I will call back.', callReason: 'Product inquiry - Eco-friendly' },
  { id: '15', time: '4:35 PM', date: '2026-02-22', callerName: 'Mark Thompson', callerPhone: '(555) 456-7890', duration: '3:45', durationSec: 225, status: 'lead_captured', summary: 'Needs post-construction cleanup for a newly renovated restaurant. Opening in 2 weeks. Urgent timeline. Captured details for priority follow-up.', transcript: 'Agent: Good afternoon! How can I help?\nCaller: I need post-construction cleaning for my restaurant.\nAgent: We handle post-construction cleanup. When is your timeline?\nCaller: We open in two weeks, so ASAP.\nAgent: Understood, we will prioritize this. Can I get your details?\nCaller: Mark Thompson, 555-456-7890, The Olive Kitchen on 5th Ave.', callReason: 'Post-construction cleanup - Urgent' },
  { id: '16', time: '5:00 PM', date: '2026-02-21', callerName: 'Nancy Lee', callerPhone: '(555) 876-1234', duration: '1:30', durationSec: 90, status: 'answered', summary: 'Asked about gift certificates for cleaning services. Explained options and how to purchase online.', transcript: 'Agent: Hello! How can I help?\nCaller: Do you sell gift certificates?\nAgent: Yes! You can purchase them online or over the phone.\nCaller: Great, I will check online. Thanks!', callReason: 'Gift certificate inquiry' },
  { id: '17', time: '3:22 PM', date: '2026-02-21', callerName: 'Carlos Mendez', callerPhone: '(555) 333-4455', duration: '4:10', durationSec: 250, status: 'lead_captured', summary: 'Property manager with 12 rental units needing turnover cleaning between tenants. Wants a bulk rate. High-value lead.', transcript: 'Agent: Thank you for calling!\nCaller: I manage rental properties and need turnover cleaning.\nAgent: How many units?\nCaller: Twelve units, usually 2-3 turnovers per month.\nAgent: We offer bulk rates for property managers. I will have our team call you.\nCaller: Carlos Mendez, 555-333-4455.', callReason: 'Property management - Bulk cleaning' },
  { id: '18', time: '11:15 AM', date: '2026-02-21', callerName: 'Unknown', callerPhone: '(555) 111-0000', duration: '0:00', durationSec: 0, status: 'missed', summary: 'Missed call.', transcript: '', callReason: 'Missed call' },
]

// ============================================================
// ErrorBoundary
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Helpers
// ============================================================
function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'answered':
      return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">Answered</Badge>
    case 'lead_captured':
      return <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">Lead Captured</Badge>
    case 'missed':
      return <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">Missed</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

// ============================================================
// Stat Card Component
// ============================================================
function StatCard({ icon, label, value, subtitle, color }: { icon: React.ReactNode; label: string; value: string | number; subtitle?: string; color: string }) {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{label}</p>
            <p className="text-3xl font-semibold mt-1 text-foreground">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={cn('p-2.5 rounded-[0.625rem]', color)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================
// Voice Call Widget Component
// ============================================================
function VoiceCallWidget({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [transcript, setTranscript] = useState<Array<{ role: string; text: string }>>([])
  const [agentThinking, setAgentThinking] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nextPlayTimeRef = useRef<number>(0)
  const callTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isMutedRef = useRef(false)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcript, agentThinking])

  const float32ToPCM16Base64 = (float32Array: Float32Array): string => {
    const pcm16 = new Int16Array(float32Array.length)
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]))
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
    }
    const bytes = new Uint8Array(pcm16.buffer)
    let binary = ''
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  const pcm16Base64ToFloat32 = (base64: string): Float32Array => {
    const binaryStr = atob(base64)
    const bytes = new Uint8Array(binaryStr.length)
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i)
    }
    const pcm16 = new Int16Array(bytes.buffer)
    const float32 = new Float32Array(pcm16.length)
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7FFF)
    }
    return float32
  }

  const startCall = async () => {
    setIsConnecting(true)
    setTranscript([])
    setCallDuration(0)
    setErrorMsg('')

    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: AGENT_ID }),
      })
      const data = await res.json()
      const { wsUrl, audioConfig } = data
      const serverSampleRate = audioConfig?.sampleRate || 24000

      const audioContext = new AudioContext({ sampleRate: serverSampleRate })
      audioContextRef.current = audioContext
      nextPlayTimeRef.current = audioContext.currentTime

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: serverSampleRate, channelCount: 1, echoCancellation: true, noiseSuppression: true },
      })
      streamRef.current = stream

      const source = audioContext.createMediaStreamSource(stream)
      const processor = audioContext.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      const silentGain = audioContext.createGain()
      silentGain.gain.value = 0
      silentGain.connect(audioContext.destination)
      source.connect(processor)
      processor.connect(silentGain)

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setIsCallActive(true)
        setIsConnecting(false)
        const startTime = Date.now()
        callTimerRef.current = setInterval(() => {
          setCallDuration(Math.floor((Date.now() - startTime) / 1000))
        }, 1000)

        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN && !isMutedRef.current) {
            const inputData = e.inputBuffer.getChannelData(0)
            const base64Audio = float32ToPCM16Base64(inputData)
            ws.send(JSON.stringify({ type: 'audio', audio: base64Audio, sampleRate: serverSampleRate }))
          }
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'audio' && msg.audio) {
            const float32 = pcm16Base64ToFloat32(msg.audio)
            const audioBuffer = audioContext.createBuffer(1, float32.length, serverSampleRate)
            audioBuffer.copyToChannel(float32, 0)
            const sourceNode = audioContext.createBufferSource()
            sourceNode.buffer = audioBuffer
            sourceNode.connect(audioContext.destination)
            const now = audioContext.currentTime
            const playTime = Math.max(now, nextPlayTimeRef.current)
            sourceNode.start(playTime)
            nextPlayTimeRef.current = playTime + audioBuffer.duration
          } else if (msg.type === 'transcript') {
            setTranscript(prev => {
              const newEntry = { role: msg.role || 'agent', text: msg.text || msg.transcript || '' }
              if (newEntry.text) return [...prev, newEntry]
              return prev
            })
            setAgentThinking(false)
          } else if (msg.type === 'thinking') {
            setAgentThinking(true)
          } else if (msg.type === 'clear') {
            nextPlayTimeRef.current = audioContext.currentTime
          } else if (msg.type === 'error') {
            console.error('Voice error:', msg)
            setErrorMsg(msg.message || 'Voice connection error')
          }
        } catch (parseErr) {
          console.error('Parse error:', parseErr)
        }
      }

      ws.onclose = () => {
        endCall()
      }

      ws.onerror = () => {
        setErrorMsg('WebSocket connection error')
        endCall()
      }
    } catch (err) {
      console.error('Failed to start call:', err)
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start call. Check microphone permissions.')
      setIsConnecting(false)
      setIsCallActive(false)
    }
  }

  const endCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current)
      callTimerRef.current = null
    }
    setIsCallActive(false)
    setIsConnecting(false)
    setAgentThinking(false)
  }, [])

  useEffect(() => {
    return () => { endCall() }
  }, [endCall])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4 backdrop-blur-[16px] bg-card/95 border border-white/[0.18] rounded-[0.875rem] shadow-xl overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={cn('w-3 h-3 rounded-full', isCallActive ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30')} />
              <CardTitle className="text-lg font-semibold">Voice Receptionist</CardTitle>
            </div>
            <button onClick={() => { endCall(); onClose() }} className="text-muted-foreground hover:text-foreground transition-colors p-1">
              <FiX className="w-5 h-5" />
            </button>
          </div>
          {isCallActive && (
            <p className="text-sm text-muted-foreground font-mono">{formatDuration(callDuration)}</p>
          )}
        </CardHeader>

        <CardContent className="space-y-4 pb-6">
          {errorMsg && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Transcript area */}
          <div className="bg-muted/50 rounded-lg h-64 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-3">
                {!isCallActive && !isConnecting && transcript.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <FiPhone className="w-7 h-7 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">Press the call button to start talking with your AI receptionist</p>
                  </div>
                )}
                {isConnecting && (
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-3 animate-pulse">
                      <FiLoader className="w-7 h-7 text-amber-600 animate-spin" />
                    </div>
                    <p className="text-sm text-muted-foreground">Connecting to receptionist...</p>
                  </div>
                )}
                {Array.isArray(transcript) && transcript.map((entry, i) => (
                  <div key={i} className={cn('flex', entry.role === 'user' ? 'justify-end' : 'justify-start')}>
                    <div className={cn('max-w-[80%] rounded-xl px-3 py-2 text-sm', entry.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border')}>
                      <p className="text-xs font-medium mb-0.5 opacity-70">{entry.role === 'user' ? 'You' : 'Receptionist'}</p>
                      <p>{entry.text}</p>
                    </div>
                  </div>
                ))}
                {agentThinking && (
                  <div className="flex justify-start">
                    <div className="bg-card border border-border rounded-xl px-4 py-2.5 text-sm">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </div>
            </ScrollArea>
          </div>

          {/* Call controls */}
          <div className="flex items-center justify-center gap-4">
            {isCallActive && (
              <button onClick={() => setIsMuted(!isMuted)} className={cn('w-12 h-12 rounded-full flex items-center justify-center transition-all', isMuted ? 'bg-red-100 text-red-600' : 'bg-muted text-foreground hover:bg-muted/80')}>
                {isMuted ? <FiMicOff className="w-5 h-5" /> : <FiMic className="w-5 h-5" />}
              </button>
            )}

            {!isCallActive && !isConnecting ? (
              <button onClick={startCall} className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-all shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105">
                <FiPhone className="w-7 h-7" />
              </button>
            ) : (
              <button onClick={endCall} disabled={isConnecting} className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all shadow-lg shadow-red-500/25 disabled:opacity-50">
                <FiPhoneOff className="w-7 h-7" />
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// Dashboard Screen
// ============================================================
function DashboardScreen({ onOpenCallWidget, useSampleData }: { onOpenCallWidget: () => void; useSampleData: boolean }) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [receptionistActive, setReceptionistActive] = useState(true)

  const calls = useSampleData ? MOCK_CALLS : []
  const todayCalls = calls.filter(c => c.date === '2026-02-22')
  const totalToday = todayCalls.length
  const leadsToday = todayCalls.filter(c => c.status === 'lead_captured').length
  const missedToday = todayCalls.filter(c => c.status === 'missed').length
  const answeredCalls = todayCalls.filter(c => c.durationSec > 0)
  const avgDuration = answeredCalls.length > 0 ? Math.round(answeredCalls.reduce((sum, c) => sum + c.durationSec, 0) / answeredCalls.length) : 0

  const recentCalls = todayCalls.slice(0, 10)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Your AI receptionist at a glance</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Receptionist</span>
            <Switch checked={receptionistActive} onCheckedChange={setReceptionistActive} />
            <Badge className={cn('text-xs', receptionistActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100')}>
              {receptionistActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FiPhoneIncoming className="w-5 h-5 text-blue-600" />} label="Total Calls Today" value={totalToday} subtitle={useSampleData ? '+3 from yesterday' : 'No data yet'} color="bg-blue-50" />
        <StatCard icon={<FiUsers className="w-5 h-5 text-amber-600" />} label="Leads Captured" value={leadsToday} subtitle={useSampleData ? '46% conversion' : 'No data yet'} color="bg-amber-50" />
        <StatCard icon={<FiClock className="w-5 h-5 text-violet-600" />} label="Avg Call Duration" value={useSampleData ? formatDuration(avgDuration) : '--:--'} subtitle={useSampleData ? 'Across answered calls' : 'No data yet'} color="bg-violet-50" />
        <StatCard icon={<FiPhoneMissed className="w-5 h-5 text-red-600" />} label="Missed Calls" value={missedToday} subtitle={useSampleData ? `${totalToday > 0 ? Math.round((missedToday / totalToday) * 100) : 0}% miss rate` : 'No data yet'} color="bg-red-50" />
      </div>

      {/* Call Receptionist Button */}
      <Card className="backdrop-blur-[16px] bg-gradient-to-r from-primary/5 via-primary/3 to-transparent border border-primary/20 rounded-[0.875rem] shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <FiPhone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Test Your AI Receptionist</h3>
                <p className="text-sm text-muted-foreground">Start a live voice call to test how your receptionist handles inquiries</p>
              </div>
            </div>
            <Button onClick={onOpenCallWidget} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-6 shadow-md">
              <FiPhone className="w-4 h-4 mr-2" /> Call Now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Calls */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FiActivity className="w-4 h-4 text-muted-foreground" /> Recent Calls
          </CardTitle>
          <CardDescription>Today&apos;s incoming calls</CardDescription>
        </CardHeader>
        <CardContent>
          {recentCalls.length === 0 ? (
            <div className="text-center py-12">
              <FiPhone className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No calls recorded yet</p>
              <p className="text-muted-foreground/60 text-xs mt-1">Enable sample data to see example calls</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Time</TableHead>
                  <TableHead>Caller</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead className="w-[120px]">Status</TableHead>
                  <TableHead className="w-[80px]">Duration</TableHead>
                  <TableHead className="w-[40px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentCalls.map((call) => (
                  <React.Fragment key={call.id}>
                    <TableRow className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setExpandedRow(expandedRow === call.id ? null : call.id)}>
                      <TableCell className="text-sm font-mono text-muted-foreground">{call.time}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium">{call.callerName}</p>
                          <p className="text-xs text-muted-foreground">{call.callerPhone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">{call.summary}</TableCell>
                      <TableCell>{getStatusBadge(call.status)}</TableCell>
                      <TableCell className="text-sm font-mono text-muted-foreground">{call.duration}</TableCell>
                      <TableCell>
                        {expandedRow === call.id ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </TableCell>
                    </TableRow>
                    {expandedRow === call.id && (
                      <TableRow>
                        <TableCell colSpan={6} className="bg-muted/20 p-4">
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Call Summary</p>
                              <p className="text-sm">{call.summary}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Reason</p>
                              <p className="text-sm">{call.callReason}</p>
                            </div>
                            {call.transcript && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transcript</p>
                                <div className="bg-card rounded-lg p-3 text-sm whitespace-pre-line border border-border">{call.transcript}</div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// Call History Screen
// ============================================================
function CallHistoryScreen({ useSampleData }: { useSampleData: boolean }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const allCalls = useSampleData ? MOCK_CALLS : []

  const filteredCalls = allCalls.filter(call => {
    const matchesSearch = searchQuery === '' || call.callerName.toLowerCase().includes(searchQuery.toLowerCase()) || call.callerPhone.includes(searchQuery) || call.summary.toLowerCase().includes(searchQuery.toLowerCase()) || call.callReason.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || call.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalPages = Math.max(1, Math.ceil(filteredCalls.length / itemsPerPage))
  const paginatedCalls = filteredCalls.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const exportCSV = () => {
    if (filteredCalls.length === 0) return
    const headers = ['Date', 'Time', 'Caller Name', 'Phone', 'Duration', 'Status', 'Reason', 'Summary']
    const rows = filteredCalls.map(c => [c.date, c.time, c.callerName, c.callerPhone, c.duration, c.status, c.callReason, `"${c.summary}"`])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'call-history.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Call History</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Complete record of all incoming calls</p>
        </div>
        <Button variant="outline" onClick={exportCSV} disabled={filteredCalls.length === 0} className="rounded-[0.625rem]">
          <FiDownload className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by name, phone, or summary..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }} className="pl-9 rounded-[0.625rem]" />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-full sm:w-[180px] rounded-[0.625rem]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="answered">Answered</SelectItem>
                <SelectItem value="lead_captured">Lead Captured</SelectItem>
                <SelectItem value="missed">Missed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardContent className="p-0">
          {filteredCalls.length === 0 ? (
            <div className="text-center py-16 px-4">
              <FiPhone className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-lg font-medium text-foreground mb-1">No calls yet</p>
              <p className="text-sm text-muted-foreground">Your AI receptionist is ready and waiting.</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">Date / Time</TableHead>
                    <TableHead className="w-[80px]">Duration</TableHead>
                    <TableHead>Caller Info</TableHead>
                    <TableHead>Summary</TableHead>
                    <TableHead className="w-[120px]">Status</TableHead>
                    <TableHead className="w-[40px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedCalls.map((call) => (
                    <React.Fragment key={call.id}>
                      <TableRow className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setExpandedRow(expandedRow === call.id ? null : call.id)}>
                        <TableCell>
                          <p className="text-sm font-medium">{call.date}</p>
                          <p className="text-xs text-muted-foreground font-mono">{call.time}</p>
                        </TableCell>
                        <TableCell className="text-sm font-mono text-muted-foreground">{call.duration}</TableCell>
                        <TableCell>
                          <p className="text-sm font-medium">{call.callerName}</p>
                          <p className="text-xs text-muted-foreground">{call.callerPhone}</p>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[250px] truncate">{call.summary}</TableCell>
                        <TableCell>{getStatusBadge(call.status)}</TableCell>
                        <TableCell>
                          {expandedRow === call.id ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                        </TableCell>
                      </TableRow>
                      {expandedRow === call.id && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-muted/20 p-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-3">
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Call Summary</p>
                                  <p className="text-sm">{call.summary}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Reason</p>
                                  <Badge variant="outline" className="text-xs">{call.callReason}</Badge>
                                </div>
                                {call.status === 'lead_captured' && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Lead Details</p>
                                    <div className="bg-amber-50 rounded-lg p-3 text-sm border border-amber-100">
                                      <p><span className="font-medium">Name:</span> {call.callerName}</p>
                                      <p><span className="font-medium">Phone:</span> {call.callerPhone}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <div>
                                {call.transcript ? (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transcript</p>
                                    <div className="bg-card rounded-lg p-3 text-sm whitespace-pre-line border border-border max-h-48 overflow-y-auto">{call.transcript}</div>
                                  </div>
                                ) : (
                                  <div className="text-center py-6 text-muted-foreground text-sm">No transcript available</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <p className="text-sm text-muted-foreground">{filteredCalls.length} call{filteredCalls.length !== 1 ? 's' : ''} total</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="rounded-[0.625rem]">Previous</Button>
                  <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="rounded-[0.625rem]">Next</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// Settings Screen
// ============================================================
function SettingsScreen() {
  const [businessInfo, setBusinessInfo] = useState({
    name: '',
    address: '',
    phone: '',
    hours: '',
  })
  const [servicesText, setServicesText] = useState('')
  const [faqs, setFaqs] = useState<Array<{ id: string; question: string; answer: string }>>([])
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' })
  const [showFaqForm, setShowFaqForm] = useState(false)
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null)

  const [websiteUrl, setWebsiteUrl] = useState('')
  const [crawlStatus, setCrawlStatus] = useState<{ loading: boolean; message: string; success: boolean | null }>({ loading: false, message: '', success: null })
  const [saveStatus, setSaveStatus] = useState<{ message: string; success: boolean | null }>({ message: '', success: null })

  const handleSave = () => {
    setSaveStatus({ message: 'Settings saved successfully!', success: true })
    setTimeout(() => setSaveStatus({ message: '', success: null }), 3000)
  }

  const addFaq = () => {
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return
    const id = `faq-${Date.now()}`
    setFaqs(prev => [...prev, { id, question: newFaq.question, answer: newFaq.answer }])
    setNewFaq({ question: '', answer: '' })
    setShowFaqForm(false)
  }

  const updateFaq = (id: string) => {
    setFaqs(prev => prev.map(f => f.id === id ? { ...f, question: newFaq.question, answer: newFaq.answer } : f))
    setNewFaq({ question: '', answer: '' })
    setEditingFaqId(null)
  }

  const deleteFaq = (id: string) => {
    setFaqs(prev => prev.filter(f => f.id !== id))
  }

  const startEditFaq = (faq: { id: string; question: string; answer: string }) => {
    setNewFaq({ question: faq.question, answer: faq.answer })
    setEditingFaqId(faq.id)
    setShowFaqForm(true)
  }

  const handleCrawl = async () => {
    if (!websiteUrl.trim()) return
    setCrawlStatus({ loading: true, message: 'Crawling website...', success: null })
    try {
      const result = await crawlWebsite(RAG_ID, websiteUrl)
      if (result.success) {
        setCrawlStatus({ loading: false, message: 'Website crawled successfully! Content added to knowledge base.', success: true })
      } else {
        setCrawlStatus({ loading: false, message: result.error || 'Failed to crawl website.', success: false })
      }
    } catch (err) {
      setCrawlStatus({ loading: false, message: 'Error crawling website.', success: false })
    }
    setTimeout(() => setCrawlStatus(prev => ({ ...prev, message: '', success: null })), 5000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Business Info & Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure your AI receptionist&apos;s knowledge</p>
      </div>

      {/* Business Details */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FiHome className="w-4 h-4 text-muted-foreground" /> Business Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="biz-name">Business Name</Label>
              <Input id="biz-name" placeholder="Your Business Name" value={businessInfo.name} onChange={(e) => setBusinessInfo(prev => ({ ...prev, name: e.target.value }))} className="rounded-[0.625rem]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="biz-phone">Phone Number</Label>
              <Input id="biz-phone" placeholder="(555) 000-0000" value={businessInfo.phone} onChange={(e) => setBusinessInfo(prev => ({ ...prev, phone: e.target.value }))} className="rounded-[0.625rem]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="biz-address">Address</Label>
            <Input id="biz-address" placeholder="123 Main St, Suite 200, City, State" value={businessInfo.address} onChange={(e) => setBusinessInfo(prev => ({ ...prev, address: e.target.value }))} className="rounded-[0.625rem]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="biz-hours">Business Hours</Label>
            <Input id="biz-hours" placeholder="Mon-Fri 9AM-6PM, Sat 9AM-5PM" value={businessInfo.hours} onChange={(e) => setBusinessInfo(prev => ({ ...prev, hours: e.target.value }))} className="rounded-[0.625rem]" />
          </div>
        </CardContent>
      </Card>

      {/* Services & Pricing */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FiFileText className="w-4 h-4 text-muted-foreground" /> Services & Pricing
          </CardTitle>
          <CardDescription>Describe your services so the receptionist can answer questions about them</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea placeholder="List your services and pricing here. For example:&#10;&#10;Standard House Cleaning - $120/visit&#10;Deep Clean - $250/visit&#10;Commercial Office Cleaning - Custom quote&#10;Move-in/Move-out Cleaning - Starting at $300" value={servicesText} onChange={(e) => setServicesText(e.target.value)} rows={6} className="rounded-[0.625rem]" />
        </CardContent>
      </Card>

      {/* FAQ Manager */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FiMessageSquare className="w-4 h-4 text-muted-foreground" /> FAQ Manager
              </CardTitle>
              <CardDescription>Add frequently asked questions for your receptionist to answer</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => { setShowFaqForm(true); setEditingFaqId(null); setNewFaq({ question: '', answer: '' }) }} className="rounded-[0.625rem]">
              <FiPlus className="w-4 h-4 mr-1" /> Add FAQ
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {showFaqForm && (
            <div className="bg-muted/30 rounded-lg p-4 space-y-3 border border-border">
              <div className="space-y-2">
                <Label>Question</Label>
                <Input placeholder="What question do customers frequently ask?" value={newFaq.question} onChange={(e) => setNewFaq(prev => ({ ...prev, question: e.target.value }))} className="rounded-[0.625rem]" />
              </div>
              <div className="space-y-2">
                <Label>Answer</Label>
                <Textarea placeholder="The answer your receptionist should provide..." value={newFaq.answer} onChange={(e) => setNewFaq(prev => ({ ...prev, answer: e.target.value }))} rows={3} className="rounded-[0.625rem]" />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={editingFaqId ? () => updateFaq(editingFaqId) : addFaq} disabled={!newFaq.question.trim() || !newFaq.answer.trim()} className="rounded-[0.625rem]">
                  <FiCheck className="w-4 h-4 mr-1" /> {editingFaqId ? 'Update' : 'Add'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setShowFaqForm(false); setEditingFaqId(null); setNewFaq({ question: '', answer: '' }) }} className="rounded-[0.625rem]">Cancel</Button>
              </div>
            </div>
          )}

          {faqs.length === 0 && !showFaqForm && (
            <div className="text-center py-8">
              <FiMessageSquare className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No FAQs added yet. Click &quot;Add FAQ&quot; to get started.</p>
            </div>
          )}

          {Array.isArray(faqs) && faqs.map((faq) => (
            <div key={faq.id} className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{faq.question}</p>
                  <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => startEditFaq(faq)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted">
                    <FiSettings className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteFaq(faq.id)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors rounded-md hover:bg-red-50">
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Knowledge Base Upload */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FiFileText className="w-4 h-4 text-muted-foreground" /> Knowledge Base Documents
          </CardTitle>
          <CardDescription>Upload documents to train your receptionist with specific business knowledge</CardDescription>
        </CardHeader>
        <CardContent>
          <KnowledgeBaseUpload ragId={RAG_ID} />
        </CardContent>
      </Card>

      {/* Website Crawl */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FiGlobe className="w-4 h-4 text-muted-foreground" /> Website Import
          </CardTitle>
          <CardDescription>Crawl your website to automatically import content into the knowledge base</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input placeholder="https://yourbusiness.com" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="rounded-[0.625rem] flex-1" />
            <Button onClick={handleCrawl} disabled={crawlStatus.loading || !websiteUrl.trim()} className="rounded-[0.625rem]">
              {crawlStatus.loading ? <FiLoader className="w-4 h-4 mr-2 animate-spin" /> : <FiGlobe className="w-4 h-4 mr-2" />}
              Crawl
            </Button>
          </div>
          {crawlStatus.message && (
            <div className={cn('text-sm p-3 rounded-lg flex items-center gap-2', crawlStatus.success === true ? 'bg-emerald-50 text-emerald-700' : crawlStatus.success === false ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700')}>
              {crawlStatus.success === true ? <FiCheck className="w-4 h-4" /> : crawlStatus.success === false ? <FiAlertCircle className="w-4 h-4" /> : <FiLoader className="w-4 h-4 animate-spin" />}
              {crawlStatus.message}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="rounded-[0.625rem]">
          <FiCheck className="w-4 h-4 mr-2" /> Save Settings
        </Button>
        {saveStatus.message && (
          <span className={cn('text-sm', saveStatus.success ? 'text-emerald-600' : 'text-red-600')}>{saveStatus.message}</span>
        )}
      </div>
    </div>
  )
}

// ============================================================
// Navigation Sidebar
// ============================================================
function SidebarNav({ activeScreen, onNavigate }: { activeScreen: string; onNavigate: (s: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiBarChart2 className="w-4.5 h-4.5" /> },
    { id: 'history', label: 'Call History', icon: <FiClock className="w-4.5 h-4.5" /> },
    { id: 'settings', label: 'Settings', icon: <FiSettings className="w-4.5 h-4.5" /> },
  ]

  return (
    <aside className="w-60 flex-shrink-0 border-r border-border bg-card/50 backdrop-blur-[16px] min-h-screen p-4 flex flex-col">
      <div className="flex items-center gap-2.5 px-2 mb-8">
        <div className="w-9 h-9 rounded-[0.625rem] bg-primary flex items-center justify-center">
          <FiPhone className="w-4.5 h-4.5 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground leading-tight">VoiceReceptionist</h2>
          <p className="text-xs text-muted-foreground">AI Assistant</p>
        </div>
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => (
          <button key={item.id} onClick={() => onNavigate(item.id)} className={cn('w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[0.625rem] text-sm font-medium transition-all', activeScreen === item.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50')}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Agent Info */}
      <div className="mt-auto pt-4 border-t border-border">
        <div className="px-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Agent Info</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-foreground">Voice Receptionist</span>
            </div>
            <p className="text-[10px] text-muted-foreground font-mono break-all">{AGENT_ID}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

// ============================================================
// Main Page
// ============================================================
export default function Page() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [useSampleData, setUseSampleData] = useState(false)
  const [callWidgetOpen, setCallWidgetOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(200,20%,96%)] text-foreground font-sans">
        <div className="flex min-h-screen">
          {/* Mobile nav toggle */}
          <div className="lg:hidden fixed top-4 left-4 z-40">
            <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="p-2 bg-card rounded-[0.625rem] shadow-md border border-border">
              <FiBarChart2 className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile overlay */}
          {mobileNavOpen && (
            <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileNavOpen(false)} />
          )}

          {/* Sidebar */}
          <div className={cn('fixed lg:static z-30 transition-transform duration-200', mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
            <SidebarNav activeScreen={activeScreen} onNavigate={(s) => { setActiveScreen(s); setMobileNavOpen(false) }} />
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Top bar */}
            <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-[16px] border-b border-border px-6 py-3 flex items-center justify-between">
              <div className="lg:hidden w-10" />
              <div className="flex-1" />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-sm text-muted-foreground cursor-pointer">Sample Data</Label>
                  <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={setUseSampleData} />
                </div>
                <Separator orientation="vertical" className="h-6" />
                <Button size="sm" onClick={() => setCallWidgetOpen(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-md shadow-emerald-500/20">
                  <FiPhone className="w-4 h-4 mr-1.5" /> Call
                </Button>
              </div>
            </div>

            {/* Screen Content */}
            <div className="p-6 max-w-6xl mx-auto">
              {activeScreen === 'dashboard' && (
                <DashboardScreen onOpenCallWidget={() => setCallWidgetOpen(true)} useSampleData={useSampleData} />
              )}
              {activeScreen === 'history' && (
                <CallHistoryScreen useSampleData={useSampleData} />
              )}
              {activeScreen === 'settings' && (
                <SettingsScreen />
              )}
            </div>
          </main>
        </div>

        {/* Voice Call Widget (floating modal) */}
        <VoiceCallWidget isOpen={callWidgetOpen} onClose={() => setCallWidgetOpen(false)} />
      </div>
    </ErrorBoundary>
  )
}
