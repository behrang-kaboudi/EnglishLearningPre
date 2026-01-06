import { useEffect, useMemo, useRef, useState } from "react";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";
import MicNoneIcon from "@mui/icons-material/MicNone";
import VolumeDownIcon from "@mui/icons-material/VolumeDown";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";

const LS_PLAY_VOL = "audio.playVolume";
const LS_MIC_GAIN = "audio.micGain";
const LS_NORMALIZE = "audio.normalizeOnUpload";
const LS_DSP = "audio.dspOnRecord";

function loadNumber(key, fallback) {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

function loadBool(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (v == null) return fallback;
    return v === "1";
  } catch {
    return fallback;
  }
}

function saveBool(key, value) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {}
}

function saveNumber(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {}
}

function KeyRow({
  item,
  onUploaded,
  onLoudness,
  onDeleted,
  playVolume,
  micGain,
  dspOnRecord,
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioGraphRef = useRef(null);
  const playAfterStopRef = useRef(false);
  const previewUrlRef = useRef("");
  const cancelRecordingRef = useRef(false);
  const [localAudioUrl, setLocalAudioUrl] = useState(item.audioUrl || "");
  const [localLoudness, setLocalLoudness] = useState(item.loudness || null);
  const [loudnessLoading, setLoudnessLoading] = useState(false);
  const [ipaValue, setIpaValue] = useState(item.ipa_fa || "");
  const [ipaSaving, setIpaSaving] = useState(false);

  useEffect(() => {
    setLocalAudioUrl(item.audioUrl || "");
  }, [item.audioUrl]);

  useEffect(() => {
    setLocalLoudness(item.loudness || null);
  }, [item.loudness]);

  useEffect(() => {
    setIpaValue(item.ipa_fa || "");
  }, [item.ipa_fa]);

  useEffect(() => {
    return () => {
      try {
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (!item.audioFile) return;
    if (localLoudness) return;
    if (loudnessLoading) return;
    // Fetch on-demand for visible rows so user immediately sees values.
    setLoudnessLoading(true);
    socket.emit(
      "ipa",
      { signal: "ensure_keyWord_loudness_in_name", data: { number: item.number } },
      (res) => {
        setLoudnessLoading(false);
        if (!res?.ok) return;
        if (res.url) setLocalAudioUrl(res.url);
        setLocalLoudness(res.loudness || null);
        if (res.loudness || res.audioFile) {
          onLoudness?.(item.number, {
            loudness: res.loudness || null,
            audioFile: res.audioFile || item.audioFile,
            audioUrl: res.url || item.audioUrl,
          });
        }
      }
    );
  }, [item.audioFile, item.number, localLoudness, loudnessLoading, onLoudness]);

  async function play() {
    if (isRecording) {
      playAfterStopRef.current = true;
      stopRecording();
      return;
    }
    const src = localAudioUrl;
    if (!src) return;
    const audio = new Audio(src);
    audio.volume = typeof playVolume === "number" ? playVolume : 1;
    await audio.play();
  }

  async function startRecording() {
    setError("");
    cancelRecordingRef.current = false;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        // Try to avoid "moving" input loudness via browser/system DSP.
        autoGainControl: false,
        echoCancellation: Boolean(dspOnRecord),
        noiseSuppression: Boolean(dspOnRecord),
      },
    });
    const mimeType = MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : "";
    let recordStream = stream;
    // Optional mic gain control via WebAudio
    try {
      const gainValue = typeof micGain === "number" ? micGain : 1;
      if (gainValue !== 1 && window.AudioContext) {
        const audioContext = new AudioContext();
        await audioContext.resume();
        const source = audioContext.createMediaStreamSource(stream);
        const gainNode = audioContext.createGain();
        gainNode.gain.value = gainValue;
        const destination = audioContext.createMediaStreamDestination();
        source.connect(gainNode);
        gainNode.connect(destination);
        recordStream = destination.stream;
        audioGraphRef.current = { audioContext, stream };
      }
    } catch (e) {
      // fall back to raw stream
      audioGraphRef.current = null;
    }

    const recorder = new MediaRecorder(
      recordStream,
      mimeType ? { mimeType } : {}
    );
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = async () => {
      // stop tracks
      try {
        const g = audioGraphRef.current;
        if (g?.stream) g.stream.getTracks().forEach((t) => t.stop());
        else stream.getTracks().forEach((t) => t.stop());
        if (g?.audioContext) await g.audioContext.close();
      } catch {}
      audioGraphRef.current = null;

      if (cancelRecordingRef.current) {
        cancelRecordingRef.current = false;
        playAfterStopRef.current = false;
        chunksRef.current = [];
        return;
      }

      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType || "audio/webm",
      });
      chunksRef.current = [];
      // Preview (play) if user pressed Play while recording
      if (playAfterStopRef.current) {
        playAfterStopRef.current = false;
        try {
          if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
          previewUrlRef.current = URL.createObjectURL(blob);
          const audio = new Audio(previewUrlRef.current);
          audio.volume = typeof playVolume === "number" ? playVolume : 1;
          // start playback; don't block upload on full playback
          audio.play().catch(() => {});
        } catch {}
      }
      await uploadBlob(blob);
    };
    recorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
  }

  function stopRecording() {
    try {
      recorderRef.current?.stop();
    } catch {}
    setIsRecording(false);
  }

  function cancelRecording() {
    cancelRecordingRef.current = true;
    try {
      chunksRef.current = [];
    } catch {}
    try {
      recorderRef.current?.stop();
    } catch {}
    setIsRecording(false);
  }

  async function uploadBlob(blob) {
    try {
      setIsUploading(true);
      setError("");
      const fd = new FormData();
      fd.append("number", String(item.number));
      fd.append("file", blob, `${item.number}_KeyWord_record.webm`);
      if (window.__normalizeOnUpload) fd.append("normalize", "1");

      const res = await fetch("/ipa/keys/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!json?.ok) throw new Error(json?.error || "Upload failed");
      setLocalAudioUrl(json.url);
      // After upload, loudness is unknown until analyzed; clear and re-fetch.
      setLocalLoudness(null);
      onUploaded?.(item.number);
    } catch (e) {
      setError(e.message || "Upload error");
    } finally {
      setIsUploading(false);
    }
  }

  function formatDb(v) {
    if (v === Infinity) return "inf";
    if (v === -Infinity) return "-inf";
    if (typeof v !== "number" || Number.isNaN(v)) return "—";
    return v.toFixed(1);
  }

  const ipaDirty = (ipaValue || "").trim() !== String(item.ipa_fa || "").trim();

  function saveIpa() {
    const newVal = (ipaValue || "").trim();
    if (!newVal) return;
    setIpaSaving(true);
    socket.emit(
      "ipa",
      { signal: "update_keyWord_ipa", data: { number: item.number, ipa_fa: newVal } },
      (res) => {
        setIpaSaving(false);
        if (!res?.ok) {
          setError(res?.error || "Failed to save ipa");
          return;
        }
        // Update local immediately; parent refresh optional
        onLoudness?.(item.number, { ipa_fa: res.item?.ipa_fa || newVal });
      }
    );
  }

  function deleteItem() {
    if (!item?.number) return;
    const ok = window.confirm(
      `Delete this record?\n\n${item.fa}\n${item.ipa_fa || ""}\n#${item.number}`
    );
    if (!ok) return;
    setError("");
    socket.emit(
      "ipa",
      {
        signal: "delete_keyWord",
        data: { number: item.number, deleteAudio: true },
      },
      (res) => {
        if (!res?.ok) {
          setError(res?.error || "Failed to delete");
          return;
        }
        onDeleted?.(item.number);
      }
    );
  }

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: item.hasAudio ? "#fff" : "#fff7f7",
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center">
        <Stack sx={{ flex: 1 }} spacing={0.75}>
          <Typography sx={{ direction: "rtl", fontSize: 20 }}>
            {item.fa}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              value={ipaValue}
              onChange={(e) => setIpaValue(e.target.value)}
              size="small"
              fullWidth
              sx={{ direction: "ltr" }}
              inputProps={{ style: { fontSize: 20, fontWeight: 600 } }}
            />
            <IconButton
              size="small"
              onClick={saveIpa}
              disabled={!ipaDirty || ipaSaving}
              title="Save IPA"
            >
              <SaveIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={deleteItem}
              title="Delete record"
              color="error"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>

        <Button
          variant="contained"
          color="primary"
          disabled={(!isRecording && !localAudioUrl) || isUploading}
          onClick={play}
          sx={{ minWidth: 90 }}
        >
          Play
        </Button>

        {isRecording ? (
          <Button
            variant="outlined"
            color="error"
            disabled={isUploading}
            onClick={cancelRecording}
            sx={{ minWidth: 90 }}
          >
            Cancel
          </Button>
        ) : null}

        <Button
          variant="contained"
          color={isRecording ? "warning" : "secondary"}
          disabled={isUploading}
          onClick={isRecording ? stopRecording : startRecording}
          sx={{ minWidth: 110 }}
        >
          {isRecording ? "Stop" : "Record"}
        </Button>

        {isUploading ? <CircularProgress size={22} /> : null}
      </Stack>
      {error ? (
        <Typography sx={{ mt: 1, color: "error.main" }}>{error}</Typography>
      ) : null}
      {localAudioUrl ? (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 1, alignItems: "center", flexWrap: "wrap" }}
        >
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
            {item.audioFile || localAudioUrl}
          </Typography>
          {loudnessLoading ? (
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              | Vol: ...
            </Typography>
          ) : null}
          {localLoudness?.rmsDb != null || localLoudness?.peakDb != null ? (
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              | Vol (RMS/Peak dB):{" "}
              {localLoudness?.rmsDb != null ? formatDb(localLoudness.rmsDb) : "—"}
              {" / "}
              {localLoudness?.peakDb != null
                ? formatDb(localLoudness.peakDb)
                : "—"}
            </Typography>
          ) : null}
        </Stack>
      ) : null}
    </Paper>
  );
}

export default function EditKeys() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("missingAudio");
  const [loudnessLoading, setLoudnessLoading] = useState(false);
  const [loudnessLoaded, setLoudnessLoaded] = useState(false);
  const [playVolume, setPlayVolume] = useState(() => loadNumber(LS_PLAY_VOL, 1));
  const [micGain, setMicGain] = useState(() => loadNumber(LS_MIC_GAIN, 3));
  const [normalizeOnUpload, setNormalizeOnUpload] = useState(() =>
    loadBool(LS_NORMALIZE, false)
  );
  const [dspOnRecord, setDspOnRecord] = useState(() => loadBool(LS_DSP, true));

  function forceMaxLevels() {
    setPlayVolume(1);
    setMicGain(3);
    saveNumber(LS_PLAY_VOL, 1);
    saveNumber(LS_MIC_GAIN, 3);
  }

  // Always start at max even after refresh.
  useEffect(() => {
    forceMaxLevels();
    // Always start with normalization OFF even after refresh.
    setNormalizeOnUpload(false);
    saveBool(LS_NORMALIZE, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep settings synced across tabs/windows
  useEffect(() => {
    function onStorage(e) {
      if (e.key === LS_PLAY_VOL || e.key === LS_MIC_GAIN) forceMaxLevels();
      if (e.key === LS_NORMALIZE) setNormalizeOnUpload(loadBool(LS_NORMALIZE, false));
      if (e.key === LS_DSP) setDspOnRecord(loadBool(LS_DSP, true));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    window.__normalizeOnUpload = normalizeOnUpload;
  }, [normalizeOnUpload]);

  function load() {
    setLoading(true);
    setError("");
    const timeoutId = setTimeout(() => {
      setError("Timeout: no response from server");
      setLoading(false);
    }, 8000);
    socket.emit("ipa", { signal: "get_keyWords", data: {} }, (res) => {
      clearTimeout(timeoutId);
      if (!res?.ok) {
        setError(res?.error || "Failed to load");
        setLoading(false);
        return;
      }
      setItems(res.list || []);
      setLoading(false);
    });
  }

  useEffect(() => {
    load();
  }, []);

  function mergeLoudness(loudnessByNumber) {
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        loudness: loudnessByNumber?.[it.number] || it.loudness || null,
      }))
    );
  }

  function setOneLoudness(number, payload) {
    setItems((prev) =>
      prev.map((it) => {
        if (it.number !== number) return it;
        const loudness = payload?.loudness ?? it.loudness ?? null;
        return {
          ...it,
          loudness,
          audioFile: payload?.audioFile || it.audioFile,
          audioUrl: payload?.audioUrl || it.audioUrl,
          ipa_fa: payload?.ipa_fa || it.ipa_fa,
        };
      })
    );
  }

  function deleteOne(number) {
    setItems((prev) => prev.filter((it) => it.number !== number));
  }

  function loadLoudness() {
    setLoudnessLoading(true);
    // Batch analyze only currently visible items to keep UI responsive.
    const targets = filteredSorted
      .filter((it) => it.audioFile && !it.loudness)
      .slice(0, 60);
    let pending = targets.length;
    if (pending === 0) {
      setLoudnessLoading(false);
      setLoudnessLoaded(true);
      return;
    }
    for (const it of targets) {
      socket.emit(
        "ipa",
        { signal: "ensure_keyWord_loudness_in_name", data: { number: it.number } },
        (res) => {
          if (res?.ok) {
            setOneLoudness(it.number, {
              loudness: res.loudness || null,
              audioFile: res.audioFile || it.audioFile,
              audioUrl: res.url || it.audioUrl,
            });
          }
          pending -= 1;
          if (pending <= 0) {
            setLoudnessLoading(false);
            setLoudnessLoaded(true);
          }
        }
      );
    }
  }

  useEffect(() => {
    if (sortMode !== "loudness") return;
    if (loudnessLoading) return;
    const need =
      items.some((it) => it.audioFile && !it.loudness) && !loudnessLoaded;
    if (need) loadLoudness();
  }, [sortMode, items, loudnessLoaded, loudnessLoading]);

  const filteredSorted = useMemo(() => {
    const q = (query || "").trim().toLowerCase();
    const list = q
      ? items.filter((it) => {
          const n = String(it.number ?? "");
          const fa = String(it.fa ?? "").toLowerCase();
          const ipa = String(it.ipa_fa ?? "").toLowerCase();
          return fa.includes(q) || ipa.includes(q) || n.includes(q);
        })
      : [...items];
    list.sort((a, b) => {
      if (sortMode === "number") return a.number - b.number;
      if (sortMode === "loudness") {
        const aVal = a.loudness?.rmsDb;
        const bVal = b.loudness?.rmsDb;
        const aMissing = aVal == null;
        const bMissing = bVal == null;
        if (aMissing !== bMissing) return aMissing ? -1 : 1;
        if (aMissing && bMissing) return a.number - b.number;
        return bVal - aVal; // louder (closer to 0) first
      }
      // missingAudio
      if (a.hasAudio === b.hasAudio) return a.number - b.number;
      return a.hasAudio ? 1 : -1;
    });
    return list;
  }, [items, query, sortMode]);

  const stats = useMemo(() => {
    const total = items.length;
    const withAudio = items.reduce((acc, it) => acc + (it.hasAudio ? 1 : 0), 0);
    return { total, withAudio };
  }, [items]);

  return (
    <div style={{ padding: 16 }}>
      <Stack spacing={2}>
        <Typography variant="h5">EditKeys</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button variant="outlined" onClick={load} disabled={loading}>
            Refresh
          </Button>
          {loading ? <CircularProgress size={22} /> : null}
          <Typography sx={{ color: "text.secondary" }}>
            Missing audio first
          </Typography>
          <Typography sx={{ ml: "auto", color: "text.secondary" }}>
            Total: {stats.total} | With audio: {stats.withAudio} | Missing:{" "}
            {stats.total - stats.withAudio}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel id="sort-mode-label">Sort</InputLabel>
            <Select
              labelId="sort-mode-label"
              label="Sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value)}
            >
              <MenuItem value="missingAudio">Missing audio first</MenuItem>
              <MenuItem value="number">Number</MenuItem>
              <MenuItem value="loudness">Loudness (RMS dB)</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            onClick={loadLoudness}
            disabled={loudnessLoading}
          >
            Analyze loudness
          </Button>
          {loudnessLoading ? <CircularProgress size={22} /> : null}
        </Stack>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          alignItems="center"
          sx={{ px: 0.5 }}
        >
          <FormControlLabel
            sx={{ m: 0, mr: 1 }}
            control={
              <Switch
                size="small"
                checked={normalizeOnUpload}
                onChange={(e) => {
                  setNormalizeOnUpload(e.target.checked);
                  saveBool(LS_NORMALIZE, e.target.checked);
                }}
              />
            }
            label={
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                Normalize (louder)
              </Typography>
            }
          />
          <FormControlLabel
            sx={{ m: 0, mr: 1 }}
            control={
              <Switch
                size="small"
                checked={dspOnRecord}
                onChange={(e) => {
                  setDspOnRecord(e.target.checked);
                  saveBool(LS_DSP, e.target.checked);
                }}
              />
            }
            label={
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                Clean voice (DSP)
              </Typography>
            }
          />
          <Box sx={{ flex: 1, minWidth: 260 }}>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.25 }}>
              Input volume ({micGain.toFixed(2)}x)
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <MicNoneIcon fontSize="small" sx={{ color: "text.secondary" }} />
              <Slider
                value={micGain}
                min={0.25}
                max={3}
                step={0.05}
                onChange={(_, v) => {
                  setMicGain(v);
                  saveNumber(LS_MIC_GAIN, v);
                }}
                sx={{
                  py: 0,
                  height: 6,
                  "& .MuiSlider-rail": { height: 6, opacity: 0.25 },
                  "& .MuiSlider-track": { height: 6 },
                  "& .MuiSlider-thumb": {
                    width: 18,
                    height: 18,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
                  },
                }}
              />
              <MicNoneIcon fontSize="small" sx={{ color: "text.secondary" }} />
            </Stack>
          </Box>

          <Box sx={{ flex: 1, minWidth: 260 }}>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.25 }}>
              Output volume ({Math.round(playVolume * 100)}%)
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <VolumeDownIcon fontSize="small" sx={{ color: "text.secondary" }} />
              <Slider
                value={playVolume}
                min={0}
                max={1}
                step={0.05}
                onChange={(_, v) => {
                  setPlayVolume(v);
                  saveNumber(LS_PLAY_VOL, v);
                }}
                sx={{
                  py: 0,
                  height: 6,
                  "& .MuiSlider-rail": { height: 6, opacity: 0.25 },
                  "& .MuiSlider-track": { height: 6 },
                  "& .MuiSlider-thumb": {
                    width: 18,
                    height: 18,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
                  },
                }}
              />
              <VolumeUpIcon fontSize="small" sx={{ color: "text.secondary" }} />
            </Stack>
          </Box>
        </Stack>
        <TextField
          label="Search (fa / ipa / number)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          size="small"
          fullWidth
        />
        <Divider />
        {error ? <Typography color="error">{error}</Typography> : null}
        {filteredSorted.map((item) => (
          <KeyRow
            key={item.number}
            item={item}
            onUploaded={load}
            onLoudness={setOneLoudness}
            onDeleted={deleteOne}
            playVolume={playVolume}
            micGain={micGain}
            dspOnRecord={dspOnRecord}
          />
        ))}
      </Stack>
    </div>
  );
}
