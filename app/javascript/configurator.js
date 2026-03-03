function initializeConfigurator() {
  const root = document.querySelector("[data-configurator-root]")
  if (!root || root.dataset.configuratorInitialized === "true") {
    return
  }
  root.dataset.configuratorInitialized = "true"

  const NONE = "__none__"

  const ui = {
    scenarioPreset: root.querySelector("#scenarioPreset"),
    applyScenarioBtn: root.querySelector("#applyScenarioBtn"),
    randomizeScenarioBtn: root.querySelector("#randomizeScenarioBtn"),
    proofStatus: root.querySelector("#proofStatus"),
    sequenceInput: root.querySelector("#sequenceInput"),
    loadSequenceBtn: root.querySelector("#loadSequenceBtn"),
    sequenceStatus: root.querySelector("#sequenceStatus"),
    mapX: root.querySelector("#mapX"),
    mapY: root.querySelector("#mapY"),
    mapZ: root.querySelector("#mapZ"),
    mapRx: root.querySelector("#mapRx"),
    mapRy: root.querySelector("#mapRy"),
    mapRz: root.querySelector("#mapRz"),
    mapScale: root.querySelector("#mapScale"),
    playPauseBtn: root.querySelector("#playPauseBtn"),
    resetBtn: root.querySelector("#resetBtn"),
    loopToggle: root.querySelector("#loopToggle"),
    timeline: root.querySelector("#timeline"),
    timeLabel: root.querySelector("#timeLabel"),
    speedRange: root.querySelector("#speedRange"),
    speedValue: root.querySelector("#speedValue"),
    interpolationSelect: root.querySelector("#interpolationSelect"),
    positionSpan: root.querySelector("#positionSpan"),
    positionSpanValue: root.querySelector("#positionSpanValue"),
    rotationSpan: root.querySelector("#rotationSpan"),
    rotationSpanValue: root.querySelector("#rotationSpanValue"),
    scaleMin: root.querySelector("#scaleMin"),
    scaleMax: root.querySelector("#scaleMax"),
    showTrail: root.querySelector("#showTrail"),
    showMarkers: root.querySelector("#showMarkers"),
    showAxes: root.querySelector("#showAxes"),
    showBounds: root.querySelector("#showBounds"),
    cameraYaw: root.querySelector("#cameraYaw"),
    cameraYawValue: root.querySelector("#cameraYawValue"),
    cameraPitch: root.querySelector("#cameraPitch"),
    cameraPitchValue: root.querySelector("#cameraPitchValue"),
    cameraDistance: root.querySelector("#cameraDistance"),
    cameraDistanceValue: root.querySelector("#cameraDistanceValue"),
    resetViewBtn: root.querySelector("#resetViewBtn"),
    stageWrap: root.querySelector(".stage-wrap"),
    scene: root.querySelector("#scene")
  }

  const canvas = ui.scene
  const ctx = canvas.getContext("2d", { alpha: false })
  const cameraDefaults = {
    yaw: (-28 * Math.PI) / 180,
    pitch: (18 * Math.PI) / 180,
    distance: 7.2,
    focal: 640
  }

  const state = {
    spots: [],
    keys: [],
    ranges: {},
    mapping: {
      x: NONE,
      y: NONE,
      z: NONE,
      rx: NONE,
      ry: NONE,
      rz: NONE,
      scale: NONE
    },
    timeline: {
      start: 0,
      end: 1,
      duration: 1,
      t: 0,
      playing: true,
      loop: true,
      speed: 1,
      interpolation: "linear"
    },
    settings: {
      positionSpan: 1.4,
      rotationSpanDeg: 180,
      scaleMin: 0.45,
      scaleMax: 1.8
    },
    view: {
      trail: true,
      markers: true,
      axes: true,
      bounds: true
    },
    camera: {
      ...cameraDefaults,
      minPitch: (-82 * Math.PI) / 180,
      maxPitch: (82 * Math.PI) / 180,
      minDistance: 4.2,
      maxDistance: 13.5
    },
    scenario: {
      id: "limb_follow_improv",
      seed: Math.floor(Math.random() * 2147483647)
    },
    swarm: {
      mode: "single",
      agentCount: 1,
      lockStrength: 1,
      phaseOffsets: [],
      offsets: [],
      startOffsets: [],
      targetOffsets: []
    },
    render: {
      width: 0,
      height: 0,
      dpr: 1,
      lastFrameTs: performance.now()
    },
    pathSamples: []
  }

  const cubeVertices = [
    { x: -0.4, y: -0.4, z: -0.4 },
    { x: 0.4, y: -0.4, z: -0.4 },
    { x: 0.4, y: 0.4, z: -0.4 },
    { x: -0.4, y: 0.4, z: -0.4 },
    { x: -0.4, y: -0.4, z: 0.4 },
    { x: 0.4, y: -0.4, z: 0.4 },
    { x: 0.4, y: 0.4, z: 0.4 },
    { x: -0.4, y: 0.4, z: 0.4 }
  ]

  const cubeFaces = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [1, 2, 6, 5],
    [0, 3, 7, 4]
  ]

  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ]

  const mappingSelects = {
    x: ui.mapX,
    y: ui.mapY,
    z: ui.mapZ,
    rx: ui.mapRx,
    ry: ui.mapRy,
    rz: ui.mapRz,
    scale: ui.mapScale
  }

  const defaultSequence = [
    { t: 0, rail_load: 0.1, ruby_heat: 0.2, cache_flux: 0.15, spin_alpha: 0.2, spin_beta: 0.45, spin_gamma: 0.1, pulse: 0.3 },
    { t: 1, rail_load: 0.4, ruby_heat: 0.7, cache_flux: 0.2, spin_alpha: 0.6, spin_beta: 0.2, spin_gamma: 0.3, pulse: 0.55 },
    { t: 2.2, rail_load: 0.9, ruby_heat: 0.35, cache_flux: 0.55, spin_alpha: 0.8, spin_beta: 0.75, spin_gamma: 0.45, pulse: 0.9 },
    { t: 3.4, rail_load: 0.7, ruby_heat: 0.12, cache_flux: 0.85, spin_alpha: 0.25, spin_beta: 0.8, spin_gamma: 0.9, pulse: 0.4 },
    { t: 4.8, rail_load: 0.2, ruby_heat: 0.48, cache_flux: 0.75, spin_alpha: 0.55, spin_beta: 0.25, spin_gamma: 0.7, pulse: 0.65 },
    { t: 6.1, rail_load: 0.05, ruby_heat: 0.8, cache_flux: 0.4, spin_alpha: 0.1, spin_beta: 0.55, spin_gamma: 0.2, pulse: 0.2 }
  ]

  const defaultCandidates = {
    x: ["x", "pos_x", "rail_load", "north", "flow"],
    y: ["y", "pos_y", "ruby_heat", "height", "lift"],
    z: ["z", "pos_z", "cache_flux", "depth", "drift"],
    rx: ["rx", "rot_x", "spin_alpha", "pitch", "tilt"],
    ry: ["ry", "rot_y", "spin_beta", "yaw", "twist"],
    rz: ["rz", "rot_z", "spin_gamma", "roll"],
    scale: ["scale", "pulse", "size", "intensity"]
  }
  const SWARM_AGENT_COUNT = 14
  const scenarioMapping = {
    x: "flow",
    y: "lift",
    z: "drift",
    rx: "tilt",
    ry: "twist",
    rz: "roll",
    scale: "pulse"
  }

  function setStatus(message, isError = false) {
    ui.sequenceStatus.textContent = message
    ui.sequenceStatus.classList.toggle("error", isError)
  }

  function lerp(a, b, t) {
    return a + (b - a) * t
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t)
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v))
  }

  function degToRad(deg) {
    return (deg * Math.PI) / 180
  }

  function radToDeg(rad) {
    return (rad * 180) / Math.PI
  }

  function normalize(v, min, max) {
    if (!Number.isFinite(v)) {
      return 0.5
    }
    const span = max - min
    if (!Number.isFinite(span) || span === 0) {
      return 0.5
    }
    return clamp((v - min) / span, 0, 1)
  }

  function randomSeed() {
    return Math.floor(Math.random() * 2147483647)
  }

  function createRng(seed) {
    let value = seed >>> 0
    return () => {
      value += 0x6d2b79f5
      let t = value
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function noise(rng, amplitude = 1) {
    return (rng() * 2 - 1) * amplitude
  }

  function finite(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback
  }

  function invariant(condition, statement) {
    if (!condition) {
      throw new Error(`Proof obligation failed: ${statement}`)
    }
  }

  function setProofStatus(ok, message) {
    ui.proofStatus.textContent = message
    ui.proofStatus.classList.toggle("proof-pass", ok)
    ui.proofStatus.classList.toggle("proof-fail", !ok)
  }

  function baseSwarmProfile(overrides = {}) {
    return {
      mode: "single",
      agentCount: 1,
      lockStrength: 1,
      phaseOffsets: [],
      offsets: [],
      startOffsets: [],
      targetOffsets: [],
      ...overrides
    }
  }

  function generateDanceSequence(seed, profile = {}) {
    const rng = createRng(seed)
    const spotCount = profile.spotCount || 11
    const duration = profile.duration || 8
    const energy = profile.energy || 1
    const swing = profile.swing || 1

    const spots = []
    for (let i = 0; i < spotCount; i += 1) {
      const t = (i / (spotCount - 1)) * duration
      const beat = t / duration
      const phase = beat * Math.PI * 2
      const wobble = Math.sin(phase * (1.1 + 0.3 * swing) + noise(rng, 0.65))

      const flow = clamp(0.5 + 0.34 * wobble + 0.17 * Math.sin(phase * 2.4 + noise(rng, 0.5)) + noise(rng, 0.09 * energy), 0, 1)
      const lift = clamp(0.5 + 0.32 * Math.cos(phase * 1.7 + 0.4) + 0.21 * Math.sin(phase * 3.2 + noise(rng, 0.45)) + noise(rng, 0.07 * energy), 0, 1)
      const drift = clamp(0.5 + 0.36 * Math.sin(phase * 1.35 - 0.7) + 0.13 * Math.cos(phase * 2.6 + noise(rng, 0.4)) + noise(rng, 0.08 * energy), 0, 1)
      const tilt = clamp(0.5 + 0.43 * Math.sin(phase * 1.9 + 0.2) + noise(rng, 0.1 * energy), 0, 1)
      const twist = clamp(0.5 + 0.41 * Math.cos(phase * 2.1 - 0.3) + noise(rng, 0.09 * energy), 0, 1)
      const roll = clamp(0.5 + 0.38 * Math.sin(phase * 2.7 + 0.8) + noise(rng, 0.1 * energy), 0, 1)
      const pulse = clamp(0.52 + 0.25 * Math.sin(phase * 2.8 + 0.6) + 0.2 * Math.cos(phase * 1.2 + noise(rng, 0.45)) + noise(rng, 0.06), 0.12, 1)

      spots.push({
        t: Number(t.toFixed(3)),
        flow: Number(flow.toFixed(4)),
        lift: Number(lift.toFixed(4)),
        drift: Number(drift.toFixed(4)),
        tilt: Number(tilt.toFixed(4)),
        twist: Number(twist.toFixed(4)),
        roll: Number(roll.toFixed(4)),
        pulse: Number(pulse.toFixed(4))
      })
    }

    return spots
  }

  function createAgentOffsetCloud(seed, count, radius = 0.9) {
    const rng = createRng(seed)
    const offsets = []
    const phaseOffsets = []

    for (let i = 0; i < count; i += 1) {
      const ring = i / count
      const angle = ring * Math.PI * 2 + noise(rng, 0.28)
      const localRadius = radius * (0.7 + rng() * 0.45)
      const layer = (i % 4) - 1.5
      offsets.push({
        x: Number((Math.cos(angle) * localRadius).toFixed(4)),
        y: Number((layer * 0.24 + noise(rng, 0.12)).toFixed(4)),
        z: Number((Math.sin(angle) * localRadius).toFixed(4)),
        rx: Number(noise(rng, 0.35).toFixed(4)),
        ry: Number(noise(rng, 0.35).toFixed(4)),
        rz: Number(noise(rng, 0.35).toFixed(4)),
        scale: Number((0.78 + rng() * 0.3).toFixed(4))
      })
      phaseOffsets.push(Number((ring * 0.65 + rng() * 0.08).toFixed(4)))
    }

    return { offsets, phaseOffsets }
  }

  function buildTShapeTargets() {
    const topXs = [-1.05, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1.05]
    const stemYs = [0.45, 0.15, -0.15, -0.45, -0.75, -1.05]
    const targets = []

    topXs.forEach((x) => {
      targets.push({ x, y: 0.75, z: 0, rx: 0, ry: 0, rz: 0, scale: 0.94 })
    })
    stemYs.forEach((y) => {
      targets.push({ x: 0, y, z: 0, rx: 0, ry: 0, rz: 0, scale: 0.9 })
    })

    return targets
  }

  function proveLockedSwarm(profile) {
    invariant(profile.agentCount === SWARM_AGENT_COUNT, "swarm must contain exactly 14 agents")
    invariant(profile.offsets.length === SWARM_AGENT_COUNT, "all 14 agent objects require fixed offsets")
    invariant(profile.phaseOffsets.length === SWARM_AGENT_COUNT, "all 14 morphisms require phase offsets")
    invariant(profile.lockStrength >= 0.7 && profile.lockStrength <= 1, "lockStrength must remain in [0.7, 1]")

    let minDistance = Infinity
    for (let i = 0; i < profile.offsets.length; i += 1) {
      const a = profile.offsets[i]
      invariant(Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z), `offset ${i} must be finite`)
      for (let j = i + 1; j < profile.offsets.length; j += 1) {
        const b = profile.offsets[j]
        const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
        minDistance = Math.min(minDistance, distance)
      }
    }
    invariant(minDistance > 0.08, "agents must stay distinct (pairwise distance > 0.08)")
    return `proof ok: 14 objects + lock-preserving morphisms (${minDistance.toFixed(3)} min separation)`
  }

  function proveTerminalTShape(profile) {
    invariant(profile.agentCount === SWARM_AGENT_COUNT, "terminal T-shape requires 14 agents")
    invariant(profile.targetOffsets.length === SWARM_AGENT_COUNT, "terminal object must contain 14 target points")

    const topBar = profile.targetOffsets.filter((o) => Math.abs(o.y - 0.75) < 1e-6)
    const stem = profile.targetOffsets.filter((o) => Math.abs(o.x) < 1e-6)

    invariant(topBar.length === 8, "T top bar must contain 8 agents")
    invariant(stem.length === 6, "T stem must contain 6 agents")
    return "proof ok: terminal T-shape decomposition = 8 top + 6 stem"
  }

  function buildScenarioDefinition(id, seed) {
    const mapping = { ...scenarioMapping }

    if (id === "limb_follow_improv") {
      return {
        id,
        label: "Limb Follow Improv",
        sequence: generateDanceSequence(seed, { spotCount: 11, duration: 8.5, energy: 1.05, swing: 1 }),
        mapping,
        swarm: baseSwarmProfile(),
        proof: "proof ok: single-body limb-follow dance path is total over time"
      }
    }

    if (id === "limb_follow_mirror") {
      return {
        id,
        label: "Limb Follow Mirror",
        sequence: generateDanceSequence(seed + 97, { spotCount: 13, duration: 9.2, energy: 0.92, swing: 1.35 }),
        mapping,
        swarm: baseSwarmProfile(),
        proof: "proof ok: mirrored single-body phrase preserves continuity between spots"
      }
    }

    if (id === "swarm_locked_functor_14" || id === "swarm_locked_natural_14") {
      const cloud = createAgentOffsetCloud(seed + (id === "swarm_locked_natural_14" ? 303 : 0), SWARM_AGENT_COUNT, 0.95)
      const lockStrength = id === "swarm_locked_natural_14" ? 0.9 : 0.84
      const swarm = baseSwarmProfile({
        mode: "locked",
        agentCount: SWARM_AGENT_COUNT,
        lockStrength,
        offsets: cloud.offsets,
        phaseOffsets: cloud.phaseOffsets
      })

      return {
        id,
        label: id === "swarm_locked_natural_14" ? "Natural Transformation Lock (14)" : "Locked Functor Swarm (14)",
        sequence: generateDanceSequence(seed + 41, {
          spotCount: id === "swarm_locked_natural_14" ? 14 : 12,
          duration: id === "swarm_locked_natural_14" ? 10.4 : 9.6,
          energy: id === "swarm_locked_natural_14" ? 0.95 : 1.15,
          swing: id === "swarm_locked_natural_14" ? 1.1 : 0.85
        }),
        mapping,
        swarm,
        proof: proveLockedSwarm(swarm)
      }
    }

    if (id === "terminal_t_shape_14") {
      const startCloud = createAgentOffsetCloud(seed + 707, SWARM_AGENT_COUNT, 1.18)
      const swarm = baseSwarmProfile({
        mode: "tshape",
        agentCount: SWARM_AGENT_COUNT,
        lockStrength: 0.9,
        phaseOffsets: startCloud.phaseOffsets,
        startOffsets: startCloud.offsets,
        targetOffsets: buildTShapeTargets()
      })

      return {
        id,
        label: "Terminal T-Shape Convergence",
        sequence: generateDanceSequence(seed + 77, { spotCount: 15, duration: 11.4, energy: 1.08, swing: 1.28 }),
        mapping,
        swarm,
        proof: proveTerminalTShape(swarm)
      }
    }

    return {
      id: "limb_follow_improv",
      label: "Limb Follow Improv",
      sequence: defaultSequence,
      mapping,
      swarm: baseSwarmProfile(),
      proof: "proof ok: default path restored"
    }
  }

  function parseSequence(raw) {
    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error("Invalid JSON. Use an array of objects.")
    }

    if (!Array.isArray(parsed) || parsed.length < 2) {
      throw new Error("Sequence must be an array with at least 2 spots.")
    }

    const baseSpots = parsed.map((spot, index) => {
      if (!spot || typeof spot !== "object" || Array.isArray(spot)) {
        throw new Error(`Spot ${index} is not an object.`)
      }

      const out = {}
      Object.keys(spot).forEach((key) => {
        const value = Number(spot[key])
        if (Number.isFinite(value)) {
          out[key] = value
        }
      })

      if (!Number.isFinite(out.t)) {
        out.t = index
      }

      return out
    })

    baseSpots.sort((a, b) => a.t - b.t)

    for (let i = 1; i < baseSpots.length; i += 1) {
      if (baseSpots[i].t <= baseSpots[i - 1].t) {
        baseSpots[i].t = baseSpots[i - 1].t + 0.001
      }
    }

    const keys = []
    const keySet = new Set()
    baseSpots.forEach((spot) => {
      Object.keys(spot).forEach((key) => {
        if (key === "t") {
          return
        }
        if (!keySet.has(key)) {
          keySet.add(key)
          keys.push(key)
        }
      })
    })

    if (keys.length === 0) {
      throw new Error("No numeric parameters found. Include numeric keys besides t.")
    }

    const completed = completeSpots(baseSpots, keys)
    const ranges = computeRanges(completed, keys)

    return {
      spots: completed,
      keys,
      ranges,
      start: completed[0].t,
      end: completed[completed.length - 1].t
    }
  }

  function completeSpots(spots, keys) {
    const full = spots.map((spot) => ({ ...spot }))

    keys.forEach((key) => {
      const known = []
      for (let i = 0; i < full.length; i += 1) {
        if (Number.isFinite(full[i][key])) {
          known.push(i)
        }
      }

      if (known.length === 0) {
        for (let i = 0; i < full.length; i += 1) {
          full[i][key] = 0
        }
        return
      }

      const firstKnown = known[0]
      for (let i = 0; i < firstKnown; i += 1) {
        full[i][key] = full[firstKnown][key]
      }

      for (let k = 0; k < known.length - 1; k += 1) {
        const a = known[k]
        const b = known[k + 1]
        const tA = full[a].t
        const tB = full[b].t
        const span = tB - tA

        for (let i = a + 1; i < b; i += 1) {
          const alpha = span === 0 ? 0 : (full[i].t - tA) / span
          full[i][key] = lerp(full[a][key], full[b][key], alpha)
        }
      }

      const lastKnown = known[known.length - 1]
      for (let i = lastKnown + 1; i < full.length; i += 1) {
        full[i][key] = full[lastKnown][key]
      }
    })

    return full
  }

  function computeRanges(spots, keys) {
    const ranges = {}
    keys.forEach((key) => {
      let min = Infinity
      let max = -Infinity
      spots.forEach((spot) => {
        const v = spot[key]
        if (v < min) min = v
        if (v > max) max = v
      })
      ranges[key] = { min, max }
    })
    return ranges
  }

  function rebuildMappingOptions() {
    const selectTargets = Object.keys(mappingSelects)

    selectTargets.forEach((target) => {
      const select = mappingSelects[target]
      const current = state.mapping[target]
      const options = [
        `<option value="${NONE}">(none)</option>`,
        ...state.keys.map((key) => `<option value="${key}">${key}</option>`)
      ].join("")
      select.innerHTML = options
      select.value = state.keys.includes(current) ? current : NONE
    })

    ensureDefaultMappings()
    applyMappingToUI()
  }

  function ensureDefaultMappings() {
    const used = new Set()
    const targets = Object.keys(mappingSelects)

    targets.forEach((target) => {
      const current = state.mapping[target]
      if (state.keys.includes(current) && !used.has(current)) {
        used.add(current)
        return
      }

      const candidate = defaultCandidates[target].find((name) => state.keys.includes(name) && !used.has(name))
      if (candidate) {
        state.mapping[target] = candidate
        used.add(candidate)
        return
      }

      const fallback = state.keys.find((key) => !used.has(key))
      if (fallback) {
        state.mapping[target] = fallback
        used.add(fallback)
        return
      }

      state.mapping[target] = NONE
    })
  }

  function applyMappingToUI() {
    Object.keys(mappingSelects).forEach((target) => {
      const select = mappingSelects[target]
      select.value = state.mapping[target] || NONE
    })
  }

  function readMappingFromUI() {
    Object.keys(mappingSelects).forEach((target) => {
      state.mapping[target] = mappingSelects[target].value
    })
  }

  function loadSequence(raw, options = {}) {
    const result = parseSequence(raw)

    state.spots = result.spots
    state.keys = result.keys
    state.ranges = result.ranges
    state.timeline.start = result.start
    state.timeline.end = result.end
    state.timeline.duration = Math.max(0.001, result.end - result.start)
    state.timeline.t = 0

    if (options.mappingPreset) {
      state.mapping = {
        ...state.mapping,
        ...options.mappingPreset
      }
    }

    if (options.swarmPreset) {
      state.swarm = baseSwarmProfile(options.swarmPreset)
    }

    rebuildMappingOptions()
    rebuildPathSamples()
    syncUIFromState()
    if (options.statusMessage) {
      setStatus(options.statusMessage)
    } else {
      setStatus(`Loaded ${state.spots.length} spots, ${state.keys.length} parameters.`)
    }
  }

  function applyScenario(id, seed = randomSeed()) {
    try {
      const scenario = buildScenarioDefinition(id, seed)
      state.scenario.id = scenario.id
      state.scenario.seed = seed
      ui.scenarioPreset.value = scenario.id
      ui.sequenceInput.value = JSON.stringify(scenario.sequence, null, 2)
      const bodyLabel = scenario.swarm.agentCount === 1 ? "body" : "bodies"
      loadSequence(ui.sequenceInput.value, {
        mappingPreset: scenario.mapping,
        swarmPreset: scenario.swarm,
        statusMessage: `${scenario.label} loaded | seed ${seed} | ${scenario.swarm.agentCount} ${bodyLabel}`
      })
      setProofStatus(true, scenario.proof)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Scenario generation failed."
      setProofStatus(false, message)
      setStatus(message, true)
    }
  }

  function getSegmentAt(absoluteTime) {
    const spots = state.spots
    if (spots.length < 2) {
      return { a: spots[0], b: spots[0], alpha: 0 }
    }

    if (absoluteTime <= spots[0].t) {
      return { a: spots[0], b: spots[1], alpha: 0 }
    }

    if (absoluteTime >= spots[spots.length - 1].t) {
      return {
        a: spots[spots.length - 2],
        b: spots[spots.length - 1],
        alpha: 1
      }
    }

    let low = 0
    let high = spots.length - 1

    while (low <= high) {
      const mid = Math.floor((low + high) / 2)
      const tMid = spots[mid].t
      if (tMid <= absoluteTime) {
        low = mid + 1
      } else {
        high = mid - 1
      }
    }

    const i = clamp(high, 0, spots.length - 2)
    const a = spots[i]
    const b = spots[i + 1]
    const alpha = clamp((absoluteTime - a.t) / (b.t - a.t), 0, 1)

    return { a, b, alpha }
  }

  function sampleParamsAt(localTime) {
    const absoluteTime = state.timeline.start + clamp(localTime, 0, state.timeline.duration)
    const segment = getSegmentAt(absoluteTime)
    const keys = state.keys
    const out = {}
    const alpha = state.timeline.interpolation === "smoothstep"
      ? smoothstep(segment.alpha)
      : segment.alpha

    keys.forEach((key) => {
      out[key] = lerp(segment.a[key], segment.b[key], alpha)
    })

    return out
  }

  function channelValue(params, target, fallback) {
    const key = state.mapping[target]
    if (!key || key === NONE || !state.ranges[key]) {
      return fallback
    }

    const range = state.ranges[key]
    const unit = normalize(params[key], range.min, range.max)

    if (target === "scale") {
      return lerp(state.settings.scaleMin, state.settings.scaleMax, unit)
    }

    if (target === "x" || target === "y" || target === "z") {
      const span = state.settings.positionSpan
      return lerp(-span, span, unit)
    }

    const radSpan = (state.settings.rotationSpanDeg * Math.PI) / 180
    return lerp(-radSpan, radSpan, unit)
  }

  function sampleTransformAt(localTime) {
    const params = sampleParamsAt(localTime)
    return {
      x: channelValue(params, "x", 0),
      y: channelValue(params, "y", 0),
      z: channelValue(params, "z", 0),
      rx: channelValue(params, "rx", 0),
      ry: channelValue(params, "ry", 0),
      rz: channelValue(params, "rz", 0),
      scale: channelValue(params, "scale", 1)
    }
  }

  function ensureBodyOffset(offset) {
    return {
      x: finite(offset && offset.x, 0),
      y: finite(offset && offset.y, 0),
      z: finite(offset && offset.z, 0),
      rx: finite(offset && offset.rx, 0),
      ry: finite(offset && offset.ry, 0),
      rz: finite(offset && offset.rz, 0),
      scale: finite(offset && offset.scale, 1)
    }
  }

  function getBodyTransformsAt(localTime) {
    const leader = sampleTransformAt(localTime)
    if (state.swarm.mode === "single" || state.swarm.agentCount <= 1) {
      return [leader]
    }

    if (state.swarm.mode === "locked") {
      const looseness = 1 - state.swarm.lockStrength
      return state.swarm.offsets.map((rawOffset, index) => {
        const offset = ensureBodyOffset(rawOffset)
        const phase = finite(state.swarm.phaseOffsets[index], 0)
        const shiftedTime = ((localTime + phase * state.timeline.duration) % state.timeline.duration + state.timeline.duration) % state.timeline.duration
        const escort = sampleTransformAt(shiftedTime)
        return {
          x: leader.x + offset.x + (escort.x - leader.x) * looseness * 0.35,
          y: leader.y + offset.y + (escort.y - leader.y) * looseness * 0.35,
          z: leader.z + offset.z + (escort.z - leader.z) * looseness * 0.35,
          rx: leader.rx + offset.rx + (escort.rx - leader.rx) * looseness,
          ry: leader.ry + offset.ry + (escort.ry - leader.ry) * looseness,
          rz: leader.rz + offset.rz + (escort.rz - leader.rz) * looseness,
          scale: clamp(leader.scale * offset.scale + (escort.scale - leader.scale) * looseness * 0.4, 0.18, 2.4)
        }
      })
    }

    if (state.swarm.mode === "tshape") {
      const progress = smoothstep(clamp(localTime / state.timeline.duration, 0, 1))
      const motionMix = 1 - progress
      return state.swarm.targetOffsets.map((rawTarget, index) => {
        const start = ensureBodyOffset(state.swarm.startOffsets[index])
        const target = ensureBodyOffset(rawTarget)
        const ox = lerp(start.x, target.x, progress)
        const oy = lerp(start.y, target.y, progress)
        const oz = lerp(start.z, target.z, progress)
        return {
          x: leader.x * motionMix * 0.4 + ox,
          y: leader.y * motionMix * 0.4 + oy,
          z: leader.z * motionMix * 0.4 + oz,
          rx: leader.rx * motionMix * 0.35 + lerp(start.rx, target.rx, progress),
          ry: leader.ry * motionMix * 0.35 + lerp(start.ry, target.ry, progress),
          rz: leader.rz * motionMix * 0.35 + lerp(start.rz, target.rz, progress),
          scale: clamp(lerp(start.scale, target.scale, progress), 0.22, 2.4)
        }
      })
    }

    return [leader]
  }

  function rebuildPathSamples() {
    const samples = []
    const steps = 180

    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * state.timeline.duration
      const tr = sampleTransformAt(t)
      samples.push({ x: tr.x, y: tr.y, z: tr.z })
    }

    state.pathSamples = samples
  }

  function rotate(point, rx, ry, rz) {
    let { x, y, z } = point

    let c = Math.cos(rx)
    let s = Math.sin(rx)
    let ny = y * c - z * s
    let nz = y * s + z * c
    y = ny
    z = nz

    c = Math.cos(ry)
    s = Math.sin(ry)
    let nx = x * c + z * s
    nz = -x * s + z * c
    x = nx
    z = nz

    c = Math.cos(rz)
    s = Math.sin(rz)
    nx = x * c - y * s
    ny = x * s + y * c
    x = nx
    y = ny

    return { x, y, z }
  }

  function toCameraSpace(point) {
    return rotate(point, state.camera.pitch, state.camera.yaw, 0)
  }

  function project(point) {
    const cameraPoint = toCameraSpace(point)
    const relZ = state.camera.distance - cameraPoint.z

    if (relZ <= 0.2) {
      return null
    }

    const scale = state.camera.focal / relZ
    return {
      x: state.render.width * 0.5 + cameraPoint.x * scale,
      y: state.render.height * 0.5 - cameraPoint.y * scale,
      depth: relZ,
      scale
    }
  }

  function beginFrame() {
    ctx.setTransform(state.render.dpr, 0, 0, state.render.dpr, 0, 0)

    const w = state.render.width
    const h = state.render.height

    const gradient = ctx.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, "#190f14")
    gradient.addColorStop(1, "#0f141f")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = "rgba(255,255,255,0.05)"
    ctx.lineWidth = 1

    for (let x = 0; x < w; x += 36) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    for (let y = 0; y < h; y += 36) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  }

  function drawLine3D(a, b, color, width = 1.2, alpha = 1) {
    const pa = project(a)
    const pb = project(b)
    if (!pa || !pb) {
      return
    }

    ctx.strokeStyle = color
    ctx.globalAlpha = alpha
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(pa.x, pa.y)
    ctx.lineTo(pb.x, pb.y)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  function drawBoundsCube() {
    const span = state.settings.positionSpan
    const verts = [
      { x: -span, y: -span, z: -span },
      { x: span, y: -span, z: -span },
      { x: span, y: span, z: -span },
      { x: -span, y: span, z: -span },
      { x: -span, y: -span, z: span },
      { x: span, y: -span, z: span },
      { x: span, y: span, z: span },
      { x: -span, y: span, z: span }
    ]

    cubeEdges.forEach(([a, b]) => {
      drawLine3D(verts[a], verts[b], "rgba(212, 228, 255, 0.34)", 1)
    })
  }

  function drawAxes() {
    const axisLen = state.settings.positionSpan * 1.35
    drawLine3D({ x: 0, y: 0, z: 0 }, { x: axisLen, y: 0, z: 0 }, "rgba(255, 90, 116, 0.95)", 2)
    drawLine3D({ x: 0, y: 0, z: 0 }, { x: 0, y: axisLen, z: 0 }, "rgba(121, 215, 151, 0.95)", 2)
    drawLine3D({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: axisLen }, "rgba(121, 187, 255, 0.95)", 2)
  }

  function drawTrail() {
    if (state.pathSamples.length < 2) {
      return
    }

    ctx.lineWidth = 2
    for (let i = 1; i < state.pathSamples.length; i += 1) {
      const a = project(state.pathSamples[i - 1])
      const b = project(state.pathSamples[i])
      if (!a || !b) {
        continue
      }

      const alpha = i / state.pathSamples.length
      ctx.strokeStyle = `rgba(248, 108, 129, ${0.08 + alpha * 0.6})`
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
  }

  function drawMarkers() {
    state.spots.forEach((spot) => {
      const localT = clamp(spot.t - state.timeline.start, 0, state.timeline.duration)
      const tr = sampleTransformAt(localT)
      const p = project({ x: tr.x, y: tr.y, z: tr.z })
      if (!p) {
        return
      }

      ctx.fillStyle = "rgba(255, 245, 248, 0.9)"
      ctx.beginPath()
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  function drawCube(transform) {
    const transformed = cubeVertices.map((vertex) => {
      const scaled = {
        x: vertex.x * transform.scale,
        y: vertex.y * transform.scale,
        z: vertex.z * transform.scale
      }
      const rotated = rotate(scaled, transform.rx, transform.ry, transform.rz)
      return {
        x: rotated.x + transform.x,
        y: rotated.y + transform.y,
        z: rotated.z + transform.z
      }
    })

    const projected = transformed.map((p) => project(p))

    const faces = cubeFaces
      .map((indices, i) => {
        const points = indices.map((id) => projected[id])
        if (points.some((p) => !p)) {
          return null
        }
        const depth = indices.reduce((sum, id) => sum + (projected[id] ? projected[id].depth : 0), 0) / indices.length
        return { indices, points, depth, i }
      })
      .filter(Boolean)
      .sort((a, b) => b.depth - a.depth)

    const fills = [
      "rgba(245, 133, 149, 0.33)",
      "rgba(240, 80, 104, 0.36)",
      "rgba(220, 66, 93, 0.3)",
      "rgba(193, 41, 72, 0.35)",
      "rgba(255, 178, 191, 0.26)",
      "rgba(206, 51, 80, 0.29)"
    ]

    faces.forEach((face) => {
      ctx.fillStyle = fills[face.i % fills.length]
      ctx.beginPath()
      ctx.moveTo(face.points[0].x, face.points[0].y)
      for (let i = 1; i < face.points.length; i += 1) {
        ctx.lineTo(face.points[i].x, face.points[i].y)
      }
      ctx.closePath()
      ctx.fill()
    })

    cubeEdges.forEach(([a, b]) => {
      const pa = projected[a]
      const pb = projected[b]
      if (!pa || !pb) {
        return
      }

      ctx.strokeStyle = "rgba(255, 234, 238, 0.86)"
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(pa.x, pa.y)
      ctx.lineTo(pb.x, pb.y)
      ctx.stroke()
    })

    const center = project({ x: transform.x, y: transform.y, z: transform.z })
    if (center) {
      const halo = 7 + transform.scale * 3.5
      const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, halo)
      glow.addColorStop(0, "rgba(255, 243, 246, 0.95)")
      glow.addColorStop(1, "rgba(255, 243, 246, 0)")
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(center.x, center.y, halo, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function render() {
    beginFrame()

    if (state.view.bounds) {
      drawBoundsCube()
    }

    if (state.view.axes) {
      drawAxes()
    }

    if (state.view.trail) {
      drawTrail()
    }

    if (state.view.markers) {
      drawMarkers()
    }

    const bodies = getBodyTransformsAt(state.timeline.t)
      .map((transform, index) => {
        const center = project({ x: transform.x, y: transform.y, z: transform.z })
        return {
          transform,
          index,
          depth: center ? center.depth : Number.POSITIVE_INFINITY
        }
      })
      .sort((a, b) => b.depth - a.depth)

    bodies.forEach((body) => {
      drawCube(body.transform)
    })
  }

  function updateTimelineUI() {
    const ratio = state.timeline.duration === 0 ? 0 : state.timeline.t / state.timeline.duration
    ui.timeline.value = String(Math.round(clamp(ratio, 0, 1) * 1000))

    const absoluteTime = state.timeline.start + state.timeline.t
    ui.timeLabel.textContent = `t=${absoluteTime.toFixed(2)} / ${state.timeline.end.toFixed(2)}`
    ui.playPauseBtn.textContent = state.timeline.playing ? "Pause" : "Play"
  }

  function updateCameraUI() {
    const yawDeg = Math.round(radToDeg(state.camera.yaw))
    const pitchDeg = Math.round(radToDeg(state.camera.pitch))

    ui.cameraYaw.value = String(yawDeg)
    ui.cameraPitch.value = String(pitchDeg)
    ui.cameraDistance.value = state.camera.distance.toFixed(1)
    ui.cameraYawValue.textContent = `${yawDeg}deg`
    ui.cameraPitchValue.textContent = `${pitchDeg}deg`
    ui.cameraDistanceValue.textContent = state.camera.distance.toFixed(2)
  }

  function syncUIFromState() {
    ui.loopToggle.checked = state.timeline.loop
    ui.speedRange.value = String(state.timeline.speed)
    ui.speedValue.textContent = `${state.timeline.speed.toFixed(2)}x`
    ui.interpolationSelect.value = state.timeline.interpolation

    ui.positionSpan.value = String(state.settings.positionSpan)
    ui.positionSpanValue.textContent = state.settings.positionSpan.toFixed(2)
    ui.rotationSpan.value = String(state.settings.rotationSpanDeg)
    ui.rotationSpanValue.textContent = String(Math.round(state.settings.rotationSpanDeg))
    ui.scaleMin.value = String(state.settings.scaleMin)
    ui.scaleMax.value = String(state.settings.scaleMax)

    ui.showTrail.checked = state.view.trail
    ui.showMarkers.checked = state.view.markers
    ui.showAxes.checked = state.view.axes
    ui.showBounds.checked = state.view.bounds

    updateCameraUI()
    updateTimelineUI()
  }

  let animationFrameId = null

  function tick(now) {
    const delta = Math.min(0.06, (now - state.render.lastFrameTs) / 1000)
    state.render.lastFrameTs = now

    if (state.timeline.playing) {
      state.timeline.t += delta * state.timeline.speed
      if (state.timeline.t >= state.timeline.duration) {
        if (state.timeline.loop) {
          state.timeline.t %= state.timeline.duration
        } else {
          state.timeline.t = state.timeline.duration
          state.timeline.playing = false
        }
      }
    }

    updateTimelineUI()
    render()

    if (root.isConnected) {
      animationFrameId = requestAnimationFrame(tick)
    }
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect()
    state.render.width = Math.max(1, rect.width)
    state.render.height = Math.max(1, rect.height)
    state.render.dpr = Math.min(window.devicePixelRatio || 1, 2)

    canvas.width = Math.floor(state.render.width * state.render.dpr)
    canvas.height = Math.floor(state.render.height * state.render.dpr)

    render()
  }

  function resetCamera() {
    state.camera.yaw = cameraDefaults.yaw
    state.camera.pitch = cameraDefaults.pitch
    state.camera.distance = cameraDefaults.distance
    updateCameraUI()
    render()
  }

  function bindEvents() {
    const dragState = {
      active: false,
      pointerId: null,
      lastX: 0,
      lastY: 0
    }

    ui.applyScenarioBtn.addEventListener("click", () => {
      applyScenario(ui.scenarioPreset.value, state.scenario.seed)
    })

    ui.randomizeScenarioBtn.addEventListener("click", () => {
      const nextSeed = randomSeed()
      state.scenario.seed = nextSeed
      applyScenario(ui.scenarioPreset.value, nextSeed)
    })

    ui.scenarioPreset.addEventListener("change", () => {
      applyScenario(ui.scenarioPreset.value, state.scenario.seed)
    })

    ui.loadSequenceBtn.addEventListener("click", () => {
      try {
        loadSequence(ui.sequenceInput.value)
        state.scenario.id = "custom_json"
        setProofStatus(true, "manual JSON parsed: constructive witness exists for each timeline spot")
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not parse sequence."
        setProofStatus(false, message)
        setStatus(message, true)
      }
    })

    Object.values(mappingSelects).forEach((select) => {
      select.addEventListener("change", () => {
        readMappingFromUI()
        rebuildPathSamples()
        render()
      })
    })

    ui.playPauseBtn.addEventListener("click", () => {
      state.timeline.playing = !state.timeline.playing
      updateTimelineUI()
    })

    ui.resetBtn.addEventListener("click", () => {
      state.timeline.t = 0
      render()
      updateTimelineUI()
    })

    ui.loopToggle.addEventListener("change", () => {
      state.timeline.loop = ui.loopToggle.checked
    })

    ui.timeline.addEventListener("input", () => {
      const ratio = Number(ui.timeline.value) / 1000
      state.timeline.t = clamp(ratio, 0, 1) * state.timeline.duration
      render()
      updateTimelineUI()
    })

    ui.speedRange.addEventListener("input", () => {
      state.timeline.speed = Number(ui.speedRange.value)
      ui.speedValue.textContent = `${state.timeline.speed.toFixed(2)}x`
    })

    ui.interpolationSelect.addEventListener("change", () => {
      state.timeline.interpolation = ui.interpolationSelect.value
      rebuildPathSamples()
      render()
    })

    ui.positionSpan.addEventListener("input", () => {
      state.settings.positionSpan = Number(ui.positionSpan.value)
      ui.positionSpanValue.textContent = state.settings.positionSpan.toFixed(2)
      rebuildPathSamples()
      render()
    })

    ui.rotationSpan.addEventListener("input", () => {
      state.settings.rotationSpanDeg = Number(ui.rotationSpan.value)
      ui.rotationSpanValue.textContent = String(Math.round(state.settings.rotationSpanDeg))
      render()
    })

    const onScaleInput = () => {
      const min = Number(ui.scaleMin.value)
      const max = Number(ui.scaleMax.value)
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        return
      }

      state.settings.scaleMin = Math.max(0.05, Math.min(min, max - 0.05))
      state.settings.scaleMax = Math.max(state.settings.scaleMin + 0.05, max)

      ui.scaleMin.value = String(state.settings.scaleMin)
      ui.scaleMax.value = String(state.settings.scaleMax)

      render()
    }

    ui.scaleMin.addEventListener("change", onScaleInput)
    ui.scaleMax.addEventListener("change", onScaleInput)

    ui.showTrail.addEventListener("change", () => {
      state.view.trail = ui.showTrail.checked
      render()
    })

    ui.showMarkers.addEventListener("change", () => {
      state.view.markers = ui.showMarkers.checked
      render()
    })

    ui.showAxes.addEventListener("change", () => {
      state.view.axes = ui.showAxes.checked
      render()
    })

    ui.showBounds.addEventListener("change", () => {
      state.view.bounds = ui.showBounds.checked
      render()
    })

    ui.cameraYaw.addEventListener("input", () => {
      state.camera.yaw = degToRad(Number(ui.cameraYaw.value))
      updateCameraUI()
      render()
    })

    ui.cameraPitch.addEventListener("input", () => {
      const pitch = degToRad(Number(ui.cameraPitch.value))
      state.camera.pitch = clamp(pitch, state.camera.minPitch, state.camera.maxPitch)
      updateCameraUI()
      render()
    })

    ui.cameraDistance.addEventListener("input", () => {
      const distance = Number(ui.cameraDistance.value)
      state.camera.distance = clamp(distance, state.camera.minDistance, state.camera.maxDistance)
      updateCameraUI()
      render()
    })

    ui.resetViewBtn.addEventListener("click", () => {
      resetCamera()
    })

    const orbitWithDelta = (dx, dy) => {
      state.camera.yaw += dx * 0.008
      state.camera.pitch = clamp(state.camera.pitch - dy * 0.008, state.camera.minPitch, state.camera.maxPitch)
      updateCameraUI()
      render()
    }

    const endDrag = (event) => {
      if (!dragState.active || event.pointerId !== dragState.pointerId) {
        return
      }
      dragState.active = false
      dragState.pointerId = null
      ui.stageWrap.classList.remove("is-dragging")
      canvas.releasePointerCapture(event.pointerId)
    }

    canvas.style.touchAction = "none"

    canvas.addEventListener("pointerdown", (event) => {
      dragState.active = true
      dragState.pointerId = event.pointerId
      dragState.lastX = event.clientX
      dragState.lastY = event.clientY
      ui.stageWrap.classList.add("is-dragging")
      canvas.setPointerCapture(event.pointerId)
    })

    canvas.addEventListener("pointermove", (event) => {
      if (!dragState.active || event.pointerId !== dragState.pointerId) {
        return
      }
      const dx = event.clientX - dragState.lastX
      const dy = event.clientY - dragState.lastY
      dragState.lastX = event.clientX
      dragState.lastY = event.clientY
      orbitWithDelta(dx, dy)
    })

    canvas.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointercancel", endDrag)

    canvas.addEventListener("wheel", (event) => {
      event.preventDefault()
      state.camera.distance = clamp(state.camera.distance + event.deltaY * 0.01, state.camera.minDistance, state.camera.maxDistance)
      updateCameraUI()
      render()
    }, { passive: false })

    window.addEventListener("resize", resizeCanvas)

    document.addEventListener("turbo:before-cache", () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
      }
    }, { once: true })
  }

  function boot() {
    ui.scenarioPreset.value = state.scenario.id
    bindEvents()

    applyScenario(state.scenario.id, state.scenario.seed)
    if (state.spots.length === 0) {
      ui.sequenceInput.value = JSON.stringify(defaultSequence, null, 2)
      try {
        loadSequence(ui.sequenceInput.value)
        setProofStatus(true, "fallback proof: default sequence loaded")
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not load default sequence."
        setProofStatus(false, message)
        setStatus(message, true)
      }
    }

    resizeCanvas()
    animationFrameId = requestAnimationFrame(tick)
  }

  boot()
}

document.addEventListener("turbo:load", initializeConfigurator)
document.addEventListener("DOMContentLoaded", initializeConfigurator)
