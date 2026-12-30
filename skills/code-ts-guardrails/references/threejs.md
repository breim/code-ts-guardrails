# Three.js games

## Contents

- Set up
- What the linter checks
- Agent rules
- Assets
- Measure

## Set up

1. Add the `three.mjs` layer. For React Three Fiber, add `r3f.mjs` also. Its plugin is a beta version, because the stable version 0.1.2 does not have the flat config for ESLint 10.
2. Keep the function limit: 30 lines, or 50 in a `.tsx` file. A long frame loop is a sign that the systems need to be separate functions, for example `movePlayer`, `resolveCollisions` and `syncMeshes`.
3. If a file has only shader source or level data, turn off `max-lines` for that file pattern. Do not turn it off for the full project.

## What the linter checks

| Problem                                             | Rule                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------- |
| `new Vector3()` or `.clone()` in a plain frame loop | `no-restricted-syntax` from `three.mjs`                                       |
| `new Vector3()` or `.clone()` in `useFrame`         | `@react-three/no-new-in-loop`, `@react-three/no-clone-in-loop` from `r3f.mjs` |
| React state that changes in each frame              | `@react-three/no-fast-state` from `r3f.mjs`                                   |

`three.mjs` finds a loop by its name: `animate`, `tick`, `update`, `fixedUpdate`, `render`, `loop` or `step`. It also finds the callback of `setAnimationLoop` and `requestAnimationFrame`. It does not follow a call into a different function. The agent rules cover that case.

## Agent rules

For each project with Three.js:

```md
- Do not allocate in the frame loop, and not in a function that the loop calls. Create vectors, matrices and colors one time, and reuse them with `set()` or `copy()`.
- Multiply each movement by the frame delta.
- When you remove an object for good, call `dispose()` on its geometry, its material and each texture. `scene.remove()` and `material.dispose()` do not free the textures. Do not dispose a resource that another object uses.
- Use `InstancedMesh` for many copies of one mesh. Share geometries and materials.
```

For a project without React Three Fiber, add:

```md
- Use `Timer` to measure time. `Clock` is deprecated since r183.
- Limit the pixel ratio with `Math.min(window.devicePixelRatio, 2)`.
```

For a project with React Three Fiber, add:

```md
- Change refs in `useFrame`. Do not call `setState` there.
- Load assets with `useLoader` or `useGLTF`, because they keep a cache.
```

For a game, add:

```md
- Keep the simulation separate from the rendering. Game rules, movement and collisions live in modules that do not import a renderer, so that a test can run them without a browser.
- For physics, use a fixed step with an accumulator, and set a maximum delta so that a paused tab does not cause a jump.
- Dispose the resources of a level when the level changes.
```

## Assets

Compress models before they go into the repository. Use Meshopt or Draco for geometry and KTX2 for textures. KTX2 textures stay compressed in the memory of the GPU. PNG and JPEG textures do not.

## Measure

Read `renderer.info` in a debug build. The React Three Fiber docs give a budget of 1000 draw calls at most, and a few hundred or fewer as the target.

To find a leak, load and unload a level three times and compare `renderer.info.memory`. The numbers must not increase. Do not expect zero, because Three.js keeps some internal textures and geometries.
