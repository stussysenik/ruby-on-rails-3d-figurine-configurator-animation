require "test_helper"

class ConfiguratorControllerTest < ActionDispatch::IntegrationTest
  test "renders configurator at root" do
    get root_url
    assert_response :success
    assert_select "[data-configurator-root]"
  end
end
