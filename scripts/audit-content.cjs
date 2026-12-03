// Read-only inventory: never print credentials or video playback identifiers.
require('@next/env').loadEnvConfig(process.cwd());
const {createClient}=require('next-sanity');
const client=createClient({projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID||'u7ai9rb7',dataset:process.env.NEXT_PUBLIC_SANITY_DATASET||'production',apiVersion:'2024-11-01',useCdn:false});
client.fetch(`*[_type in ["course","module","lesson"] && !(_id in path("drafts.**"))]{_id,_type,title,isPublished,"slug":slug.current,"mux":defined(muxPlaybackId),"heroMux":defined(heroSignVideo->muxPlaybackId),"modules":modules[]->_id,"lessons":lessons[]->_id}`).then(rows=>console.log(JSON.stringify(rows,null,2))).catch(error=>{console.error(error.message);process.exitCode=1;});
