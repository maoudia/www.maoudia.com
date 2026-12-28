// The program of the graphics card that draws the assistant.
import { FACE_FRAGMENT, FACE_VERTEX } from '../face-shader'

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, FACE_VERTEX],
    [gl.FRAGMENT_SHADER, FACE_FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return program
}
/** One triangle that covers the whole picture. */
function coverPicture(gl: WebGL2RenderingContext, program: WebGLProgram) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'at')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
}

/** Nothing when the graphics card refuses the program. */
export async function createProgram(gl: WebGL2RenderingContext) {
  const program = compile(gl)
  // The graphics card compiles on its side. The page stays smooth in the meantime.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((done) => setTimeout(done, 30))
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  coverPicture(gl, program)
  const places = new Map<string, WebGLUniformLocation | null>()
  const senders = gl as unknown as Record<string, (place: WebGLUniformLocation | null, list: number[]) => void>
  const send = (name: string, values: number[]) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
    senders[`uniform${values.length}fv`]!(places.get(name)!, values)
  }
  return {
    /** Draws one image. Each value has the name of its uniform. */
    draw(width: number, height: number, values: Record<string, number[]>) {
      send('size', [width, height])
      for (const [name, list] of Object.entries(values)) send(name, list)
      gl.viewport(0, 0, width, height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
