---
title: 渲染与效果
description: 了解如何绘制 2D 场景、应用 Bloom 和 Monitor，以及控制视图和粒子。
order: 5
category: 系统
---

<span id="una-escena-una-textura-intermedia" aria-hidden="true"></span>

## 一个场景，一张中间纹理

`RenderManager` 通过 `Draw(const sf::Drawable&)` 将场景的 SFML 对象绘制到 `target_`。纹理尺寸跟随窗口尺寸。

每帧开始时，`BeginDrawing` 清空目标并绘制背景。`FinishDrawing` 完成纹理更新、应用效果，然后返回由 Engine 显示到窗口的纹理。场景不需要直接管理窗口。

<span id="cadena-de-posprocesado" aria-hidden="true"></span>

## 后处理链

参考代码选择了以下效果：

```cpp
// Post Process Effects
 effects_.emplace_back(std::make_unique<EffectBloom>());
 effects_.emplace_back(std::make_unique<EffectMonitor>());
 // effects_.emplace_back(std::make_unique<EffectGlitch>());
```

只有着色器可用时才会加入 Bloom 和 Monitor。为了应用多个效果，`FinishDrawing` 交替使用两个目标，将上一阶段的输出作为下一阶段的输入。

| 效果 | 状态 | 功能 |
| --- | --- | --- |
| Bloom | 已实现并启用 | 在一半分辨率下模糊图像，再将结果叠加到原图。 |
| Monitor | 已实现并启用 | 应用以分辨率和时间为参数的显示器着色器。 |
| Glitch | 实验性；已禁用 | 类和着色器存在，但加入管线的代码已注释。 |
| 颜色反转 | 实验性；未连接 | 类和着色器存在，但 RenderManager 没有将其加入效果链。 |

“实验性”描述的是当前集成状态，并不代表有预定的启用日期。

<span id="las-cuatro-etapas-de-bloom" aria-hidden="true"></span>

## Bloom 的四个阶段

```text
场景图像
       ↓
1. Downsample → 纹理 A，宽高各减半
       ↓
2. Blur（垂直） → 纹理 B
       ↓
3. Blur（水平） → 纹理 A
       ↓
4. 加法合成：原图 + 纹理 A
```

`EffectBloom` 从 `Content/Shaders` 加载 `Default.vert`、`Downsample.frag`、`Blur.frag` 和 `Additive.frag`。中间纹理的尺寸在构造效果时确定。

这一结构可以说明现有的渲染阶段，但没有已发布的测量数据可以据此给出性能提升百分比。

<span id="vistas-y-coordenadas" aria-hidden="true"></span>

## 视图与坐标

管理器提供两个简单操作：

```cpp
void RenderManager::SetView(const sf::View &view) {
  target_.setView(view);
}

void RenderManager::ResetView() {
  SetView(target_.getDefaultView());
}
```

它们用于访问 SFML 的 2D 视图。系统没有 `CameraManager` 或 3D 摄像机。只有文档场景会把视图对准携带其主摄像机的对象；在其他场景中，由场景自己移动视图。`CursorManager` 可以查询转换到指定 `sf::View` 坐标下的光标位置。

`RenderManager::Resize` 按窗口实际尺寸调整场景和后处理的主要纹理。`GetFitView` 让游戏区域居中并保持宽高比。背景填满剩余区域，界面和光标共用内容视图。

<span id="partículas" aria-hidden="true"></span>

## 粒子

`ParticleManager` 管理具有位置、速度、加速度、寿命、尺寸和颜色的粒子。`Update` 推进运动并删除寿命结束的粒子；`Render` 绘制随时间逐渐透明的方块。

默认上限为 **128 个粒子**。向量会预留该容量；当没有空间或寿命无效时，`Emit` 会丢弃新粒子。该上限是实现配置，并非对引擎最大容量的测量。

场景决定何时更新和绘制粒子。Engine 在切换场景时清除它们。Runner 使用该系统呈现移动时的尘土。

`EmitBurst` 使用 `ParticleEmitterConfig` 和 `RandomManager` 创建粒子。它验证取值范围，并将数量限制在可用容量内。

<span id="animación-y-colisiones" aria-hidden="true"></span>

## 动画与碰撞

`SpriteAnimator` 推进循环或单次播放的片段，报告经过的帧并计算精灵图矩形。`AnimationManager` 管理句柄、分组和暂停；Runner 获取动画器并直接推进奔跑动画。

`CollisionManager` 为轴对齐矩形提供 `Intersect` 和 `Sweep`。扫描返回接触时间、法线和初始重叠状态；Runner 和 Bounce 将其用于部分碰撞。它不是通用物理引擎。

动画器只创建和配置一次；保留分组并在每次更新时推进：

```cpp
const AnimationGroup group = 1;
const AnimationHandle handle = ctx.animations.Create(group);
ctx.animations.Configure(handle, {0, 6, 12.f}, SpritePlaybackMode::Loop);
ctx.animations.AdvanceGroup(group, ctx.time.GetDeltaTime());
```

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [RenderManager 管线](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/RenderManager.cpp)。
- [Bloom 实现](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Graphics/Effects/EfflectBloom.cpp)。
- [Monitor 着色器](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Shaders/Monitor.frag)。
- [粒子](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/ParticleManager.cpp)。

- [AnimationManager](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Managers/AnimationManager.h).
- [SpriteAnimator](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Graphics/SpriteAnimator/SpriteAnimator.h).
- [CollisionManager](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Managers/CollisionManager.h).
