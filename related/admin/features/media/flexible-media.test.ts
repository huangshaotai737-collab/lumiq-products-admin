import {execFileSync} from 'node:child_process';
import {describe,it,expect,vi,beforeAll,afterAll} from 'vitest';
import {inspectMedia,validateUpload} from './validate';
import {syntheticImage,syntheticVideo} from './fixtures';
vi.mock('server-only',()=>({}));
const previous=process.env.MEDIA_FFPROBE_PATH;
beforeAll(()=>{process.env.MEDIA_FFPROBE_PATH=execFileSync('which',['ffprobe'],{encoding:'utf8'}).trim();});
afterAll(()=>{if(previous)process.env.MEDIA_FFPROBE_PATH=previous;else delete process.env.MEDIA_FFPROBE_PATH;});
describe('interchangeable product media',()=>{
 it('validates a real PNG in a video slot',async()=>{
  const result=await inspectMedia(syntheticImage,{profile:'asset_ffdf5cbbf1ff2d17',fileName:'tablet.png',mime:'image/png',size:syntheticImage.length});
  expect(result).toMatchObject({mime:'image/png',width:64,height:36,duration:null});
 });
 it('validates a real MP4 in an image slot without stretching to the old aspect ratio',async()=>{
  const result=await inspectMedia(syntheticVideo,{profile:'asset_137d79f5442fc11a',fileName:'tablet.mp4',mime:'video/mp4',size:syntheticVideo.length});
  expect(result).toMatchObject({mime:'video/mp4',width:64,height:36,codec:'h264'});
 });
 it('enforces separate image/video size limits and the configured storage cap',()=>{
  const common={profile:'asset_137d79f5442fc11a',fileName:'tablet',size:25*1024*1024};
  expect(()=>validateUpload({...common,mime:'image/png'},52428800)).toThrow();
  expect(validateUpload({...common,mime:'video/mp4'},52428800).maxBytes).toBe(52428800);
  expect(()=>validateUpload({...common,mime:'video/mp4'},20971520)).toThrow();
 });
});
