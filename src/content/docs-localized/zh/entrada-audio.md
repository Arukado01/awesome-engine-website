---
title: 输入、音频与界面
description: 了解动作绑定、手柄、全局快捷键、音频播放和 TGUI 控件。
order: 8
category: 系统
---

<span id="una-acción-varias-entradas" aria-hidden="true"></span>

## 一个动作，多种输入

InputManager 使用整数动作标识符和存储绑定的 `unordered_multimap`。一个动作可以关联多个输入。只要其中一个绑定处于按下状态，`Pressed(action)` 就返回真。

参考修订中的绑定类型如下：

```cpp
struct Keyboard {
  sf::Keyboard::Scan key;
};
struct Mouse {
  sf::Mouse::Button button;
};
struct Gamepad {
  GamepadButton button;
  int id = 0;
};
struct Axis {
  sf::Joystick::Axis axis;
  float threshold = 0.5f;
  int id = 0;
};

using Binding = std::variant<Keyboard, Mouse, Gamepad, Axis>;
```

这些类型属于 `Input` 命名空间。`Pressed` 查询当前状态；`JustPressed` 和 `JustReleased` 给出本帧的按下或松开边沿，在 `Scene::Update` 之前计算。需要处理离散事件时，场景还可以使用 `OnEvent`。

轴值除以 100 进行归一化，然后与配置的正阈值或负阈值比较。Engine 在切换场景时清除绑定，因此各游戏必须在开始时重新设置自己的绑定。

<span id="mandos-y-cursor" aria-hidden="true"></span>

## 手柄与光标

代码中包含 Xbox 和 PlayStation 的逻辑按钮表；通用配置直接使用物理按钮编号。默认的 `Auto` 配置在识别到 Microsoft 厂商标识时选择 Xbox 表，其他情况使用 PlayStation 表。玩家可以在手柄偏好中选择其他配置，引擎会将其保存到 `Save.json`。这种启发式判断不能保证所有手柄具有相同映射。

Xbox 表中没有为 L2/R2 扳机分配按钮，因此 L2 或 R2 的按钮绑定会从扳机读取：在 Windows 上，Microsoft 手柄通过 XInput 读取；否则读取共享的 Z 轴，若偏好设置分离了扳机，则读取 Z 轴和 R 轴。轴是独立的绑定类型。

CursorManager 使用左摇杆移动光标，并应用手柄偏好中的死区、灵敏度和反转设置。它也能将鼠标位置转换为视图坐标。GuiManager 将逻辑 South 按钮转换成控件的点击事件。

<span id="atajos-globales" aria-hidden="true"></span>

## 全局快捷键

| 输入 | 操作 |
| --- | --- |
| F12 | 保存 PNG 截图。 |
| Alt + Enter | 试用切换全屏，需要确认。数字键盘上的 Enter 键也可以使用。 |
| Enter | 保留待确认的屏幕模式并保存。没有待确认的更改时，它会像其他按键一样传给场景。 |
| R | 重启活动场景。 |
| Escape / 手柄 Start | 在游戏中打开或关闭暂停面板。有待确认的屏幕模式更改时，将其还原。 |
| M / 手柄 Select | 返回主菜单。 |

快捷键由 `EngineVisitor` 处理。在 `ScenePolicy` 中声明 `handlesPause` 的场景会像普通按键一样接收 Escape、Start、R、M 和 Select。失去焦点会暂停场景。重新获得焦点后，只有覆盖层和屏幕模式确认都未打开时才会恢复。

Alt + Enter 会先试用新模式，并打开带 10 秒倒计时的窗口；即使场景处于暂停，倒计时也按真实时间计算。按 Enter 或 Mantener 按钮会保留该模式并保存到 `Content/Save.json`；按 Escape、Start、Revertir 按钮、再次按 Alt + Enter 或倒计时结束，都会恢复先前的模式。确认后的模式会在下次启动时直接应用，不再询问。

<span id="audio-de-la-revisión-de-referencia" aria-hidden="true"></span>

## 参考修订中的音频

AudioManager 管理全局音量和 Music/Effect 声道音量。ResourceManager 提供共享缓冲区和音乐；每个场景管理自己的音源。

```cpp
void AudioManager::SetGlobalVolume(float volume) {
  sf::Listener::setGlobalVolume(volume);
}
```

<span id="trabajo-local-en-desarrollo" aria-hidden="true"></span>

<span id="grupos-de-audio" aria-hidden="true"></span>

### 音频分组

`AudioManager::CreateGroup` 创建 `AudioGroup`，组织场景的声音和音乐。分组只暂停和恢复之前正在播放的音源，并可停止或调整声道。Runner 和 Bounce 使用了它。

在场景中保留分组以维持其音源，例如：

```cpp
auto sound = audioGroup.AddSound(ctx.resources.AcquireSound("RunnerJump.wav"), 20.f);
if (sound) audioGroup.Play(*sound);
```

<span id="interfaz-tgui" aria-hidden="true"></span>

## TGUI 界面

GuiManager 将 TGUI 与 SFML 窗口连接，加载 `Content/Themes/Dark.txt`，应用 `Relidux.otf` 字体，启用 Tab 导航，并提供添加或移除控件的方法。

覆盖层通过 `magic_enum` 根据 `OverlaySelection` 创建按钮。选择结果只被消费一次，随后由 Engine 执行对应操作。GUI 在场景后处理完成后绘制。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [输入类型](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Utils/InputBindings.h)。
- [绑定查询](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/InputManager.cpp)。
- [手柄映射](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Utils/InputBindings.cpp)。
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/AudioManager.cpp)。
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/GuiManager.cpp)。
- [全局快捷键](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/EngineVisitor.cpp)。
- [屏幕模式确认](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/Engine.cpp)。

- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Managers/AudioGroup.h).
