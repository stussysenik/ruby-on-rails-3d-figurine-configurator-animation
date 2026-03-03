require "application_system_test_case"

class ConfiguratorFlowTest < ApplicationSystemTestCase
  test "interactive configurator workflow" do
    visit root_path

    assert_selector "[data-configurator-root]"
    assert_text "3D Ruby on Rails Configurator"
    assert_selector "#scene"

    assert_selector "#sequenceStatus", text: /loaded/i
    assert_selector "#cameraYawValue", text: "-28deg"
    assert_selector "#proofStatus", text: /proof ok/i

    play_pause = find("#playPauseBtn")
    assert_equal "Pause", play_pause.text

    play_pause.click
    assert_equal "Play", find("#playPauseBtn").text

    find("#playPauseBtn").click
    assert_equal "Pause", find("#playPauseBtn").text

    find("#playPauseBtn").click
    execute_script <<~JS
      const timeline = document.querySelector('#timeline');
      timeline.value = '500';
      timeline.dispatchEvent(new Event('input', { bubbles: true }));
    JS

    assert_text /t=\d+\.\d{2}\s\/\s\d+\.\d{2}/

    execute_script <<~JS
      const yaw = document.querySelector('#cameraYaw');
      yaw.value = '45';
      yaw.dispatchEvent(new Event('input', { bubbles: true }));
    JS
    assert_selector "#cameraYawValue", text: "45deg"
    click_button "Reset View"
    assert_selector "#cameraYawValue", text: "-28deg"

    select "14-Agent Locked Functor Swarm", from: "scenarioPreset"
    click_button "Apply Scenario"
    assert_selector "#proofStatus", text: /14 objects/
    assert_selector "#sequenceStatus", text: /14 bodies/

    select "Terminal T-Shape Convergence", from: "scenarioPreset"
    click_button "Apply Scenario"
    assert_selector "#proofStatus", text: /8 top \+ 6 stem/

    fill_in "sequenceInput", with: <<~JSON
      [
        {"t":0, "a": 1, "b": 10},
        {"t":1.5, "a": 2, "b": 20},
        {"t":3, "a": 4, "b": 40}
      ]
    JSON
    click_button "Load Sequence"

    assert_selector "#sequenceStatus", text: "Loaded 3 spots, 2 parameters."
    assert_selector "#mapX option", text: "a"
    assert_selector "#mapY option", text: "b"

    fill_in "sequenceInput", with: "{"
    click_button "Load Sequence"
    assert_selector "#sequenceStatus.error", text: "Invalid JSON. Use an array of objects."
  end
end
