app [Context, program] { pf: platform "../sdk/platform/main.roc" }
import pf.Web
import pf.Url
import pf.Html
import Course
import generated/Routes
import generated/Layout
import generated/Catalog
import generated/Packet
import generated/Intro
import generated/Step
import generated/Finish
import "chrome.html" as chrome : Str
import generated/Guide

Context : List(Course.Model)
program = {init!, respond!, shutdown!}
init! : () => Try(Context, [InitFailed(Str)])
init! = || Ok(Course.models)
shutdown! : Context => {}
shutdown! = |_ctx| {}

page_with_guide : Str, Html.Html, Str, Str, U64, Str -> Web.Response
page_with_guide = |title,body,kind,slug,position,guide_href| Html.ok(Layout.render({
 title,body,chrome:Html.raw(chrome),page:kind,slug,position:position.to_str(),guide_href,
}))

page : Str, Html.Html, Str, Str, U64 -> Web.Response
page = |title,body,kind,slug,position| {
 guide_href = if slug.is_empty() {"/guide"} else {"/guide?from=${slug}.${position.to_str()}"}
 page_with_guide(title,body,kind,slug,position,guide_href)
}

Origin : { key : Str, href : Str }
empty_origin : Origin
empty_origin = {key:"",href:""}

origin_from : Str, Context -> Origin
origin_from = |value,models| {
 match value.split_first(".") {
  Err(_)=>empty_origin
  Ok({before:slug,after:number})=>match (models.find_first(|m| m.slug==slug),U64.from_str(number)) {
   (Ok(m),Ok(n))=>{
    if n>m.steps.len()+1 or n.to_str()!=number {return empty_origin}
    href=if n==0 {Routes.lesson_path(m)} else if n>m.steps.len() {Routes.finish_path(m)} else {Routes.step_path({slug:m.slug,number:n})}
    {key:"${m.slug}.${n.to_str()}",href}
   }
   _=>empty_origin
  }
 }
}

guide_path : Origin -> Str
guide_path=|origin| if origin.key.is_empty() {"/guide"} else {"/guide?from=${origin.key}"}

show_guide : Origin -> Web.Response
show_guide=|origin| {
 body=Guide.render({has_origin:!origin.key.is_empty(),return_url:origin.href,return_label:if origin.key.ends_with(".0") {"Return to preparation"} else {"Return to my fold"},example_suffix:if origin.key.is_empty() {""} else {"&from=${origin.key}"}})
 page_with_guide("Paper guide",body,"guide","",0,guide_path(origin))
}

missing = Web.html(404, "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Lesson not found | Origami</title><link rel=\"stylesheet\" href=\"/assets/studio.css\"><main class=\"guide wrap\"><h1>Lesson not found</h1><p>Choose a model to return to the course.</p><a class=\"primary\" href=\"/\">All lessons</a></main></html>")

catalog : Context -> Web.Response
catalog = |models| {
 rows = models.map(|m| {
  slug:m.slug, title:m.title, skill:m.skill, meta:m.catalog_meta, order:m.order,
  href:Routes.lesson_path(m), image:"/assets/${m.slug}.svg",
 })
 match models.first() {
  Ok(first) => page("Your first folds",Catalog.render({ first_link:Routes.lesson_path(first),first_title:Course.first_title,models:rows,total:models.len().to_str() }),"home","",0)
  Err(_) => missing
 }
}

intro : Course.Model, U64 -> Web.Response
intro = |m,total| page(m.title, Intro.render({
 has_box_orbit:m.slug=="box", print_pages:m.print_pages, slug:m.slug, title:m.title, order:m.order,total:total.to_str(), intro:m.intro, skill:m.skill,
 count:m.steps.len().to_str(), prep:m.prep, image:"/assets/${m.slug}.svg",
 begin:Routes.step_path({slug:m.slug,number:1}),
}),"prep",m.slug,0)

show_step : Course.Model, U64, Str, Origin -> Web.Response
show_step = |m,n,section,origin| {
 if n==0 or n>m.steps.len() { return missing }
 match m.steps.get(n-1) {
  Err(_) => missing
  Ok(s) => {
   reading=section=="fixes" or section=="moves"
   reference_back="${guide_path(origin)}#${section}"
   last = n==m.steps.len()
   items = m.steps.map(|item| {
    href:Routes.step_path({slug:m.slug,number:item.number}),
    label:"${item.number.to_str()}. ${item.name}",current:item.number==n, filled:item.number<=n,
   })
   body=Step.render({
    reading,fixes_link:if reading {"${guide_path(origin)}#fixes"} else {"/guide?from=${m.slug}.${n.to_str()}#fixes"},return_url:origin.href,has_origin:!origin.key.is_empty(),reference_back,section_title:if section=="fixes" {"Quick fixes"} else {"Moves"},
    slug:m.slug, title:m.title,num:n.to_str(),count:m.steps.len().to_str(),name:s.name,action:s.action,check:s.check,
    recovery:s.recovery,revisit:Html.raw(s.revisit),turn_link:Html.raw(s.turn_link),before:s.before,after:s.after,board_label:s.board_label,direction:s.direction,
    has_direction:!s.direction.is_empty(),has_middle:!s.middle.is_empty(),middle_label:s.middle_label,can_play:s.can_play,middle:s.middle,middle_caption:s.middle_caption,has_caption:!s.before_caption.is_empty(),before_caption:s.before_caption,after_caption:s.after_caption,finish_label:"After",
    previous:if n==1 {Routes.lesson_path(m)} else {Routes.step_path({slug:m.slug,number:n-1})},
    next:if last {Routes.finish_path(m)} else {Routes.step_path({slug:m.slug,number:n+1})},
    next_title:if last {"Check finished model"} else {"Next step"},items,prepare:Routes.lesson_path(m),tuck:s.direction=="Tuck inside",aids:Html.raw(s.aids),depth_study:Html.raw(s.depth_study),
   })
   title="${m.title} · Step ${n.to_str()}"
   if reading {page_with_guide(title,body,"example",m.slug,n,reference_back)} else {page(title,body,"step",m.slug,n)}
  }
 }
}

finish : Course.Model -> Web.Response
finish = |m| {
 has_next = !m.next_slug.is_empty()
 body=Finish.render({
  has_next,next_note:m.next_note,print_pages:m.print_pages,has_orbit:m.slug=="teller",slug:m.slug,title:m.title,image:"/assets/${m.slug}.svg",goal:m.goal,proof:m.proof,
  previous:Routes.step_path({slug:m.slug,number:m.steps.len()}),
  next:if has_next { Routes.lesson_path({slug:m.next_slug}) } else {Routes.home_path},
  next_title:if has_next {"Next lesson"} else {"Back to lessons"},
 })
 page(m.title,body,"finish",m.slug,m.steps.len()+1)
}

packet : Course.Model, Str, Origin -> Web.Response
packet = |model,via,origin| {
 back = match via {
  "prep" => {href:Routes.lesson_path(model),label:"Back to lesson"}
  "finish" => {href:Routes.finish_path(model),label:"Back to finished model"}
  "guide" => {href:"${guide_path(origin)}#fold-offline",label:"Back to paper guide"}
  _ => {href:Routes.home_path,label:"All lessons"}
 }
 Html.ok(Packet.render({title:model.title,slug:model.slug,back_url:back.href,back_label:back.label,sheets:Html.raw(model.print_body)}))
}

respond! : Web.Request, Context => Try(Web.Response, [RequestFailed(Str)])
respond! = |request,models| Ok(match Routes.match_request(request.method,request.target) {
 Matched(Home) => catalog(models)
 Matched(Guide) => show_guide(origin_from(Url.query_param_from_target(request.target,"from").ok_or(""),models))
 Matched(Connect) => Web.reply(302,[{name:"location",value:"/assets/connect.html"}],[])
 Matched(Lesson({slug})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>intro(m,models.len()) Err(_)=>missing }
 Matched(Step({slug,number})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>show_step(m,number,Url.query_param_from_target(request.target,"ref").ok_or(""),origin_from(Url.query_param_from_target(request.target,"from").ok_or(""),models)) Err(_)=>missing }
 Matched(Packet({slug})) => match models.find_first(|m| m.slug==slug) {
  Ok(m)=>packet(m,Url.query_param_from_target(request.target,"via").ok_or(""),origin_from(Url.query_param_from_target(request.target,"from").ok_or(""),models))
  Err(_)=>missing
 }
 Matched(Finish({slug})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>finish(m) Err(_)=>missing }
 NotFound => missing
 MethodNotAllowed({allowed}) => Web.reply(405,Routes.method_not_allowed_headers(allowed),Str.to_utf8("Method not allowed"))
})
