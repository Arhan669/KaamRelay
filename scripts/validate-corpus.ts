import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { languages } from '../src/lib/health-rules';
const schema=z.object({name:z.string().min(1),language:z.string().refine(v=>languages.includes(v)),license:z.enum(['CC0-1.0','CC-BY-4.0','CC-BY-SA-4.0']),source_url:z.url(),public_data_consent:z.literal(true),records:z.array(z.object({text:z.string().min(1).max(2000),translation:z.string().min(1).max(2000)}).strict()).min(1).max(10000)}).strict();
const path=process.argv[2];if(!path)throw new Error('Usage: bun scripts/validate-corpus.ts /path/to/public-corpus.json');
const data=schema.parse(JSON.parse(await readFile(path,'utf8')));const seen=new Set<string>();for(const r of data.records){if(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\b\d{10,}\b/.test(r.text+' '+r.translation))throw new Error('Potential personal data detected; manual review required.');seen.add(createHash('sha256').update(r.text.normalize('NFC').trim()+'\n'+r.translation.normalize('NFC').trim()).digest('hex'));}console.log(JSON.stringify({name:data.name,language:data.language,license:data.license,source_url:data.source_url,unique_records:seen.size,duplicates:data.records.length-seen.size,status:'requires_license_and_privacy_review',imported:false},null,2));
