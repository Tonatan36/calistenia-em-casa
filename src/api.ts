export type Session={id:number;dateKey:string;focus:"corpo"|"bracos"|"pernas"|"abdomen"|"costas";level:"iniciante"|"intermediario"|"avancado";location:"tudo"|"casa"|"academia";items:string[];done:Record<string,number>;finishedAt:string|null;effort:number|null;updatedAt:string};
const KEY="calistenia-sessoes-v1";
const load=():Session[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch{return[]}};
const save=(s:Session[])=>localStorage.setItem(KEY,JSON.stringify(s.slice(0,60)));
export const api={
 async getHome(_a?:any){return{sessions:load().sort((a,b)=>b.id-a.id)}},
 async saveSession(a:any){const s=load();const now=new Date().toISOString();let id=a.id;const row={...a,id:id??Date.now(),finishedAt:a.finished?now:null,effort:a.effort??null,updatedAt:now};delete row.finished;const i=s.findIndex(x=>x.id===id);if(i>=0)s[i]=row;else s.unshift(row);save(s);return{id:row.id}},
 async deleteSession(a:{id:number}){save(load().filter(x=>x.id!==a.id));return{ok:true}}
};
export type ApiResponse<T,A extends keyof T>=T[A] extends (...args:any)=>any?Awaited<ReturnType<T[A]>>:never;
