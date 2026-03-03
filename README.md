# 3D Ruby on Rails Animation Configurator

A Rails-powered 3D animation configurator that maps arbitrary time-series parameters into cube-space movement, supports multi-body swarm choreography, and exposes runtime proof obligations (Curry-Howard style invariants) for scenario integrity.

![Configurator Overview](docs/images/configurator-overview.png)

## Highlights

- 3D cube animation renderer (Canvas) with timeline playback and interpolation.
- Flexible JSON input (`t` + any numeric parameters).
- Mapping layer from arbitrary keys to transform channels (`x/y/z`, `rx/ry/rz`, `scale`).
- Camera orbit: drag to tilt, wheel zoom, yaw/pitch/distance sliders, reset.
- Scenario engine:
  - single-body dance-like limb-follow presets
  - 14-agent locked swarm presets
  - terminal 14-agent T-shape convergence
- Proof status runtime checks (constructive invariants for swarm/topology constraints).

## Screenshots

### Terminal T-shape Scenario
![Terminal T-shape](docs/images/configurator-terminal-tshape.png)

### Mobile View
![Mobile View](docs/images/configurator-mobile.png)

## Architecture

- Rails route/controller/view:
  - `root "configurator#index"`
  - `app/controllers/configurator_controller.rb`
  - `app/views/configurator/index.html.erb`
- Rendering and interaction runtime:
  - `app/javascript/configurator.js`
- Styling:
  - `app/assets/stylesheets/application.css`

## Scenario and Proof Model

Scenario presets are generated deterministically from a seed.

- `limb_follow_improv`
- `limb_follow_mirror`
- `swarm_locked_functor_14`
- `swarm_locked_natural_14`
- `terminal_t_shape_14`

Proof checks include:
- exact 14-agent cardinality for locked swarm and terminal shape scenarios
- finite/valid offsets and phase arrays
- separation constraints for lock stability
- T-shape decomposition constraint (`8 top + 6 stem`)

## Local Run

1. Install dependencies:
   - `bundle install`
2. Prepare database:
   - `bin/rails db:prepare`
3. Start server:
   - `bin/rails server`
4. Open:
   - `http://127.0.0.1:3000`
   - if `3000` is occupied, run `bin/rails server -p 3100`

## Testing

- Unit/integration:
  - `bin/rails test`
- System/browser tests:
  - `bin/rails test:system`

## Collaboration, Reporting, and Archiving

- Contribution process: `CONTRIBUTING.md`
- Traceability notes: `docs/DEVELOPMENT_PROGRESS.md`
- Reporting/archive policy: `docs/REPORTING_AND_ARCHIVE.md`
- Generate local work log archive entry:
  - `bin/worklog`
- Work logs are stored in:
  - `docs/reports/archive/`

## GitHub Collaboration Assets

- PR template: `.github/pull_request_template.md`
- Issue templates: `.github/ISSUE_TEMPLATE/*`
- CI + artifacts: `.github/workflows/ci.yml`
  - archives unit/system test logs
  - archives failure screenshots for system tests
