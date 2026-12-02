app [Context, program] { pf: platform "../sdk/platform/main.roc" }
import pf.Web
import pf.Html
import Course
import generated/Routes
import generated/Layout
import generated/Catalog
import generated/Intro
import generated/Step
import generated/Finish
import "chrome.html" as chrome : Str
import "guide.html" as guide : Str

Context : List(Course.Model)
program = {init!, respond!, shutdown!}
init! : () => Try(Context, [InitFailed(Str)])
init! = || Ok(Course.models)
shutdown! : Context => {}
shutdown! = |_ctx| {}

page : Str, Html.Html, Str, Str, U64 -> Web.Response
page = |title, body, kind, slug, position| Html.ok(Layout.render({
 title, body, chrome:Html.raw(chrome), page:kind, slug, position:position.to_str(),
}))

missing = Web.html(404, "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Lesson not found | Origami</title><link rel=\"stylesheet\" href=\"/assets/studio.css\"><main class=\"guide wrap\"><h1>Lesson not found</h1><p>Choose a model to return to the course.</p><a class=\"primary\" href=\"/\">All lessons</a></main></html>")

catalog : Context -> Web.Response
catalog = |models| {
 rows = models.map(|m| {
  slug:m.slug, title:m.title, skill:m.skill, count:m.steps.len().to_str(), order:m.order,
  href:Routes.lesson_path(m), image:"/assets/${m.slug}.svg",
 })
 match models.first() {
  Ok(first) => page("Your first folds",Catalog.render({ first_link:Routes.lesson_path(first),first_title:first.title,models:rows,total:models.len().to_str() }),"home","",0)
  Err(_) => missing
 }
}

intro : Course.Model, U64 -> Web.Response
intro = |m,total| page(m.title, Intro.render({
 slug:m.slug, title:m.title, order:m.order,total:total.to_str(), intro:m.intro, skill:m.skill,
 count:m.steps.len().to_str(), prep:m.prep, image:"/assets/${m.slug}.svg",
 begin:Routes.step_path({slug:m.slug,number:1}),
}),"prep",m.slug,0)

show_step : Course.Model, U64 -> Web.Response
show_step = |m,n| {
 if n==0 or n>m.steps.len() { return missing }
 match m.steps.get(n-1) {
  Err(_) => missing
  Ok(s) => {
   last = n==m.steps.len()
   items = m.steps.map(|item| {
    href:Routes.step_path({slug:m.slug,number:item.number}),
    label:"${item.number.to_str()}. ${item.name}",current:item.number==n, filled:item.number<=n,
   })
   body=Step.render({
    slug:m.slug, title:m.title,num:n.to_str(),count:m.steps.len().to_str(),name:s.name,action:s.action,check:s.check,
    recovery:s.recovery,before:s.before,after:s.after,board_label:s.board_label,direction:s.direction,
    has_direction:!s.direction.is_empty(),has_middle:!s.middle.is_empty(),middle:s.middle,middle_caption:s.middle_caption,has_caption:!s.before_caption.is_empty(),before_caption:s.before_caption,after_caption:s.after_caption,finish_label:"After",
    previous:if n==1 {Routes.lesson_path(m)} else {Routes.step_path({slug:m.slug,number:n-1})},
    next:if last {Routes.finish_path(m)} else {Routes.step_path({slug:m.slug,number:n+1})},
    next_title:if last {"Check finished model"} else {"Next step"},items,prepare:Routes.lesson_path(m),tuck:s.direction=="Tuck inside",aids:Html.raw(s.aids),
   })
   page("${m.title} · Step ${n.to_str()}",body,"step",m.slug,n)
  }
 }
}

finish : Course.Model -> Web.Response
finish = |m| {
 has_next = !m.next_slug.is_empty()
 body=Finish.render({
  slug:m.slug,title:m.title,image:"/assets/${m.slug}.svg",goal:m.goal,proof:m.proof,
  previous:Routes.step_path({slug:m.slug,number:m.steps.len()}),
  next:if has_next { Routes.lesson_path({slug:m.next_slug}) } else {Routes.home_path},
  next_title:if has_next {"Next lesson"} else {"Back to lessons"},
 })
 page(m.title,body,"finish",m.slug,m.steps.len()+1)
}

respond! : Web.Request, Context => Try(Web.Response, [RequestFailed(Str)])
respond! = |request,models| Ok(match Routes.match_request(request.method,request.target) {
 Matched(Home) => catalog(models)
 Matched(Guide) => page("Paper guide",Html.raw(guide),"guide","",0)
 Matched(Connect) => Web.reply(302,[{name:"location",value:"/assets/connect.html"}],[])
 Matched(Lesson({slug})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>intro(m,models.len()) Err(_)=>missing }
 Matched(Step({slug,number})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>show_step(m,number) Err(_)=>missing }
 Matched(Finish({slug})) => match models.find_first(|m| m.slug==slug) { Ok(m)=>finish(m) Err(_)=>missing }
 NotFound => missing
 MethodNotAllowed({allowed}) => Web.reply(405,Routes.method_not_allowed_headers(allowed),Str.to_utf8("Method not allowed"))
})
