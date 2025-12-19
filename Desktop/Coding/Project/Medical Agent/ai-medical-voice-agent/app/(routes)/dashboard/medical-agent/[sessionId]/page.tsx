"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import Image from "next/image";
import Vapi from "@vapi-ai/web";
import { Button } from "@/components/ui/button";
import { Circle, Loader, PhoneCall, PhoneOff } from "lucide-react";
import { doctorAgent } from "../../_components/DoctorAgentCard";

/* ================= TYPES ================= */

export type SessionDetail = {
  id: number;
  notes: string;
  sessionId: string;
  report: any;
  selectedDoctor: doctorAgent;
  createdOn: string;

  chiefComplaint?: string;
  summary?: string;
  symptoms?: string[];
  duration?: string;
  severity?: string;
  medicationsMentioned?: string[];
  recommendations?: string[];
};

type Message = {
  role: string;
  text: string;
};

/* ================= COMPONENT ================= */

export default function MedicalVoiceAgent() {
  const { sessionId } = useParams();

  const [sessionDetail, setSessionDetail] = useState<SessionDetail | null>(null);
  const [callStarted, setCallStarted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [currentRole, setCurrentRole] = useState<string | null>(null);

  /* ✅ Vapi must live in useRef (NOT state) */
  // const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY!)
  const vapi = useRef<Vapi | null>(null);

  /* ================= FETCH SESSION ================= */

  useEffect(() => {
    sessionId && GetSessionDetails();
  }, [sessionId]);

  const GetSessionDetails = async () => {
    const result = await axios.get(`/api/session-chat?sessionId=${sessionId}`);
    const data = result.data;
    console.log(data)
    setSessionDetail(data)
  };

  /* ================= START CALL ================= */
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    if (!apiKey) {
      console.error("Vapi API Key is missing from ENV");
      return;
    }
    vapi.current = new Vapi(apiKey);
    vapi.current.on('error', (err) => {
      console.error("Vapi SDK Error:", err);
      setLoading(false);
      setCallStarted(false);
    });
    return () => {
      vapi.current?.stop();
    };
  }, []);

  const StartCall = async () => {
    const assistantId = process.env.NEXT_PUBLIC_VAPI_VOICE_ASSISTANT_ID;

    if (!vapi.current || !assistantId) {
      console.error("Vapi not initialized or Assistant ID missing");
      return;
    }

    setLoading(true);

    try {
      // Attach call listeners before starting
      vapi.current.on('call-start', () => {
        console.log("Call successfully started");
        setCallStarted(true);
        setLoading(false);
      });

      vapi.current.on('call-end', () => {
        setCallStarted(false);
        setLoading(false);
      });

      vapi.current.on('message', (message) => {
        if (message.type === 'transcript' && message.transcriptType === 'final') {
          setMessages((prev) => [...prev, { role: message.role, text: message.transcript }]);
        }
      });

      // Start the call
      await vapi.current.start(assistantId);

    } catch (err) {
      console.error("Error during vapi.start():", err);
      setLoading(false);
    }
  };

  /* ================= END CALL ================= */

  // const EndCall = async () => {
  //   console.log("🔥 EndCall clicked");
  //   setLoading(true);

  //   await GenerateReport();

  //   vapiRef.current?.stop();
  //   vapiRef.current = null;

  //   setCallStarted(false);
  //   setLoading(false);
  // };

  /* ================= REPORT ================= */

  // const GenerateReport = async () => {
  //   console.log("🔥 GenerateReport EXECUTING");

  //   try {
  //     const res = await axios.post("/api/medical-report", {
  //       sessionId,
  //       sessionDetail,
  //       messages,
  //     });

  //     console.log("✅ Report generated:", res.data);
  //     return res.data;
  //   } catch (err) {
  //     console.error("❌ Report API failed:", err);
  //   }
  // };

  return (
    <div className="p-5 border rounded-3xl bg-secondary">
      <div className="flex justify-between items-center">
        <h2 className="p-1 px-2 border rounded-md flex gap-2 items-center">
          <Circle
            className={`w-4 h-4 rounded-full${callStarted ? "bg-green-500" : "bg-red-500"
              }`}
          />
          {callStarted ? "Connected" : "Not Connected"}
        </h2>
      </div>

      {sessionDetail && (
        <div className="flex flex-col items-center mt-10">
          <Image
            src={sessionDetail.selectedDoctor.image}
            alt="Doctor"
            width={120}
            height={120}
            className="rounded-full"
          />

          <h2 className="mt-2 text-lg">
            {sessionDetail.selectedDoctor.specialist}
          </h2>
          <p className="text-sm text-gray-400">AI Medical Voice Agent</p>

          <div className="mt-10 px-10 text-center">
            {messages.slice(-4).map((msg, i) => (
              <p key={i} className="text-gray-500">
                {msg.role}: {msg.text}
              </p>
            ))}
            {liveTranscript && (
              <p className="text-lg">
                {currentRole}: {liveTranscript}
              </p>
            )}
          </div>

          {!callStarted ? (
            <Button onClick={StartCall} disabled={loading} className="mt-20">
              {loading ? <Loader className="animate-spin" /> : <PhoneCall />}
              Start Call
            </Button>
          ) : (
            <Button
              variant="destructive"
              // onClick={EndCall}
              disabled={loading}
              className="mt-20"
            >
              {loading ? <Loader className="animate-spin" /> : <PhoneOff />}
              End Call
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
